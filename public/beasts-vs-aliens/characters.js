/* Beasts vs Aliens: every character, drawn in code.
   Shared by the game (game.js) and the field guide (roster.js).
   Each draw function paints one character standing on 0,0: beasts face right, aliens face left.
   Options (all optional): t time, act 0..1 for its special move, hurt, hp and max, hit flash, walk, eat. */
window.BVA = (() => {
'use strict';
const INK = '#33211f', TAU = Math.PI * 2;

// ---------- drawing helpers
function ell(c, x, y, rx, ry, fill, lw = 4, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); }
}
function shadow(c, rx) { c.beginPath(); c.ellipse(0, 0, rx, rx * 0.24, 0, 0, TAU); c.fillStyle = 'rgba(30,60,20,.25)'; c.fill(); }
// a cluster of circles outlined as one shape: stroke wide, then fill over the inner lines
function blob(c, circles, fill, lw = 4) {
  c.beginPath();
  for (const [x, y, r] of circles) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); }
  c.lineWidth = lw * 2; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = fill; c.fill();
}

// ---------- the animals and the alien (each drawn standing on 0,0, facing its enemy)
// a soft ball shading: light from the top left
function shade(c, x, y, r, cols) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r * 1.1);
  cols.forEach((col, i) => g.addColorStop(i / (cols.length - 1), col));
  return g;
}
function bigEye(c, x, y, t, rx, ry, look = 1, phase = 0) {
  if (((t + phase) % 3.7) < 0.12) {
    c.beginPath(); c.moveTo(x - rx, y); c.quadraticCurveTo(x, y + ry * 0.6, x + rx, y);
    c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); return;
  }
  ell(c, x, y, rx, ry, '#fff', 2.5);
  ell(c, x + look * rx * 0.25, y + ry * 0.08, rx * 0.62, ry * 0.66, INK, 0);
  ell(c, x + look * rx * 0.25 + rx * 0.22, y - ry * 0.26, rx * 0.24, rx * 0.24, '#fff', 0);
  ell(c, x + look * rx * 0.25 - rx * 0.2, y + ry * 0.3, rx * 0.1, rx * 0.1, 'rgba(255,255,255,.8)', 0);
}

function drawHen(c, t, o = {}) {
  shadow(c, 32);
  const f = o.flap || o.act || 0, bob = Math.sin(t * 4), hurt = o.hurt > 0;
  const peck = Math.max(0, Math.sin(t * 0.9 + 1) - 0.9) * 10;      // now and then she dips her head
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  // legs with three toes each
  c.strokeStyle = INK; c.lineWidth = 6.5;
  const legs = () => { c.beginPath(); for (const x of [-9, 9]) { c.moveTo(x, -16); c.lineTo(x + 1, -2); c.moveTo(x - 6, 0); c.lineTo(x + 1, -2); c.lineTo(x + 8, 0); c.moveTo(x + 1, -2); c.lineTo(x + 3, 1); } c.stroke(); };
  legs(); c.strokeStyle = '#f29a1c'; c.lineWidth = 3.5; legs();

  c.translate(0, -2 - Math.abs(bob) * 1.5 - f * 6);
  c.scale(1 + bob * 0.02 + f * 0.04, 1 - bob * 0.02 - f * 0.04);
  // tail plume
  ell(c, -36, -33, 7, 13, '#efd9ae', 3.5, -1.2);
  ell(c, -35, -45, 8, 16, '#f7e8c8', 3.5, -0.85);
  ell(c, -29, -54, 8, 17, '#fffaf0', 3.5, -0.45);
  ell(c, -33, -63, 3, 5, '#d98b3a', 0, -0.45);
  // body
  ell(c, 0, -34, 31, 27, shade(c, 0, -34, 31, hurt ? ['#fff', '#ffe2da', '#eab3a3'] : ['#ffffff', '#fff5e2', '#e6cfa3']));
  c.strokeStyle = 'rgba(176,128,72,.45)'; c.lineWidth = 2;
  for (const [x, y] of [[20, -30], [14, -22], [24, -20], [8, -14], [18, -12]]) { c.beginPath(); c.arc(x, y, 4.5, 0.3, Math.PI - 0.3); c.stroke(); }
  // wing, with feather edges
  c.save(); c.translate(-6, -38); c.rotate(-f * 1.1 * Math.abs(Math.sin(t * 30)) + bob * 0.05);
  c.rotate(-0.28);
  c.beginPath(); c.moveTo(16, 0); c.bezierCurveTo(12, -8, -10, -8, -20, 2); c.bezierCurveTo(-26, 8, -18, 14, -10, 13); c.bezierCurveTo(0, 13, 12, 10, 16, 0); c.closePath();
  c.fillStyle = shade(c, 0, 2, 18, ['#fff4dc', '#ecd3a4', '#c9a56c']); c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
  c.strokeStyle = 'rgba(120,80,40,.55)'; c.lineWidth = 2;
  for (const x of [-14, -6, 2]) { c.beginPath(); c.moveTo(x, 3); c.quadraticCurveTo(x - 3, 8, x - 6, 11); c.stroke(); }
  c.restore();
  // head
  c.save(); c.translate(peck * 0.5, peck); c.rotate(peck * 0.02);
  const red = shade(c, 16, -84, 10, ['#ff8a6a', '#e8452e', '#b52c1c']);
  ell(c, 8, -82, 6, 7, red, 3); ell(c, 16, -86, 6.5, 8.5, red, 3); ell(c, 24, -81, 5.5, 6.5, red, 3);
  ell(c, 15, -63, 18, 17, shade(c, 15, -63, 18, hurt ? ['#fff', '#ffe2da', '#eab3a3'] : ['#ffffff', '#fff7e8', '#ecd9b6']));
  const open = f > 0 ? 3 : 0;
  c.beginPath(); c.moveTo(30, -67); c.quadraticCurveTo(40, -66, 46, -61); c.lineTo(30, -60 + open * 0.2); c.closePath();
  c.fillStyle = '#ffb627'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(30, -60 + open); c.lineTo(42, -59 + open); c.lineTo(30, -55 + open); c.closePath();
  c.fillStyle = '#e8870c'; c.fill(); c.stroke();
  ell(c, 32, -50, 4, 6.5, red, 3);
  bigEye(c, 20, -67, t, 5.5, 6.5, 1);
  c.beginPath(); c.moveTo(16, -75); c.lineTo(14, -78); c.moveTo(20, -76); c.lineTo(20, -79.5); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  ell(c, 12, -57, 5.5, 3.2, 'rgba(255,120,120,.5)', 0);
  c.restore();
  c.restore();
}

function drawPorcupine(c, t, o = {}) {
  shadow(c, 36);
  const k = o.kick || o.act || 0, bob = Math.sin(t * 3.2), hurt = o.hurt > 0;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.translate(-k * 5, 0); c.scale(1 + k * 0.07 + bob * 0.015, 1 - k * 0.07 - bob * 0.015);
  const cx = -4, cy = -32;
  ell(c, -18, -6, 9, 6, '#5b3a2a', 3); ell(c, 12, -6, 9, 6, '#5b3a2a', 3);
  // three layers of banded quills, back to front
  const fills = ['#3a271d', '#4f3426', '#664431'];
  for (let layer = 0; layer < 3; layer++) {
    const n = 13 - layer * 2;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (0.9 + (i + layer * 0.5) / (n - 1 + layer) * 1.02);
      const len = [32, 25, 17][layer] + (i % 2) * 6 + k * (10 - layer * 3) + Math.sin(t * 6 + i + layer) * 1.2;
      const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
      const bx = cx + ca * 24, by = cy + sa * 19, tx = cx + ca * (30 + len), ty = cy + sa * (24 + len);
      c.beginPath(); c.moveTo(bx + px * 5, by + py * 5); c.lineTo(tx, ty); c.lineTo(bx - px * 5, by - py * 5); c.closePath();
      c.fillStyle = fills[layer]; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
      const m1 = 0.5, m2 = 0.78, lx = (u) => bx + (tx - bx) * u, ly = (u) => by + (ty - by) * u;
      c.beginPath(); c.moveTo(lx(m1), ly(m1)); c.lineTo(lx(m2), ly(m2)); c.lineWidth = 3 - layer * 0.4; c.strokeStyle = '#f3e3c3'; c.stroke();
    }
  }
  // body and belly
  ell(c, -2, -30, 32, 25, shade(c, -2, -30, 32, hurt ? ['#e8b394', '#c99474', '#9a6448'] : ['#d39a6c', '#a9714b', '#77492f']));
  c.save(); c.beginPath(); c.ellipse(-2, -30, 30, 23, 0, 0, TAU); c.clip();
  ell(c, 6, -14, 22, 12, 'rgba(240,200,160,.45)', 0); c.restore();
  // face
  ell(c, 23, -29, 17, 15, shade(c, 23, -29, 17, ['#fbe0bd', '#e9bd90', '#c9966a']), 3.5);
  ell(c, 8, -50, 6.5, 5.5, '#e6b98c', 3); ell(c, 8, -50, 3, 2.5, '#c98a72', 0);
  bigEye(c, 23, -39, t, 5.2, 6.2, 1, 1.3);
  // eyebrow: set when firing
  c.beginPath(); c.moveTo(17, -49 + k * 2); c.lineTo(29, -48 - k * 2); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  ell(c, 39, -31, 6, 5, shade(c, 39, -31, 6, ['#7a5a52', '#33211f', '#1a100e']), 0);
  ell(c, 37.5, -33, 1.8, 1.4, '#fff', 0);
  if (k > 0.3) ell(c, 33, -22, 3, 3.5, '#6b2a2a', 2);
  else { c.beginPath(); c.arc(33, -25, 4, 0.3, Math.PI - 0.5); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); }
  ell(c, 17, -25, 5, 3, 'rgba(255,120,120,.5)', 0);
  ell(c, 24, -10, 7, 5, '#5b3a2a', 3);
  c.restore();
}

function horn(c, x, y, dir, broken) {
  c.beginPath(); c.moveTo(x - 8, y + 8);
  if (broken) { c.lineTo(x - 5, y - 4); c.lineTo(x - 1, y - 1); c.lineTo(x + 2, y - 7); c.lineTo(x + 5, y - 2); c.lineTo(x + 8, y + 8); }
  else { c.quadraticCurveTo(x + dir * 2, y - 24, x + dir * 15, y - 30); c.quadraticCurveTo(x + dir * 7, y - 12, x + 8, y + 8); }
  c.closePath();
  const g = c.createLinearGradient(x, y + 8, x + dir * 15, y - 30);
  g.addColorStop(0, '#d9c49a'); g.addColorStop(1, '#fff8e6');
  c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  if (!broken) { c.beginPath(); c.moveTo(x - 4, y - 2); c.lineTo(x + 5, y - 4); c.moveTo(x - 1 + dir * 2, y - 12); c.lineTo(x + 6 + dir * 2, y - 14); c.lineWidth = 2; c.strokeStyle = 'rgba(120,90,50,.55)'; c.stroke(); }
}
function alienLeg(c, x, col) {
  ell(c, x, -14, 12, 15, col);
  for (let i = 0; i < 3; i++) ell(c, x - 10 + i * 5, -1, 2.6, 3.4, '#f4e7c8', 2, 0.5);
}
// the aliens are space critters: shaggy, one glowing eye, an antenna that picks up the barn's smell
function drawAlien(c, t, o = {}) {
  const w = o.walk || 0, eating = !!o.eat || (o.act || 0) > 0, hue = o.hue || 275, flash = (o.hit || 0) > 0.3;
  const hp = o.max ? o.hp / o.max : 1;
  const base = `hsl(${hue} 50% 54%)`, hi = `hsl(${hue} 72% 74%)`, lo = `hsl(${hue} 46% 34%)`, dark = `hsl(${hue} 42% 30%)`, belly = `hsl(${hue} 70% 80%)`;
  const step = Math.sin(w * 6);
  shadow(c, 46);
  alienLeg(c, 12 + step * 7, dark); alienLeg(c, -14 - step * 7, dark);
  c.save();
  c.translate(0, -Math.abs(Math.cos(w * 6)) * 4);
  c.rotate(eating ? Math.sin(t * 16) * 0.04 : step * 0.035);

  // antenna with a glowing bulb
  const ax = 4 + Math.sin(t * 3 + hue) * 7, ay = -140;
  c.beginPath(); c.moveTo(-2, -104); c.quadraticCurveTo(-4, -124, ax, ay);
  c.lineWidth = 7; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 3; c.strokeStyle = lo; c.stroke();
  const glow = c.createRadialGradient(ax, ay, 2, ax, ay, 18);
  glow.addColorStop(0, 'rgba(190,255,110,.8)'); glow.addColorStop(1, 'rgba(190,255,110,0)');
  c.fillStyle = glow; c.beginPath(); c.arc(ax, ay, 18, 0, TAU); c.fill();
  ell(c, ax, ay, 6.5, 6.5, shade(c, ax, ay, 6.5, ['#f4ffd0', '#a8f04a', '#5fae1e']), 3);
  horn(c, -24, -106, -1, hp <= 0.5); horn(c, 18, -108, 1, false);

  // shaggy body
  const bumps = [];
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; bumps.push([Math.cos(a) * 38, -66 + Math.sin(a) * 42, 12]); }
  bumps.push([0, -66, 40]);
  blob(c, bumps, flash ? '#f6eeff' : shade(c, 0, -66, 52, [hi, base, lo]), 4);
  if (!flash) {
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2.5; c.lineCap = 'round';
    for (const [x, y] of [[-20, -100], [-30, -92], [-8, -104], [10, -102]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y + 6, x + 6, y + 9); c.stroke(); }
    c.strokeStyle = `hsla(${hue},45%,25%,.45)`;
    for (const [x, y] of [[30, -40], [34, -56], [24, -28], [-30, -34]]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 3, y + 5, x + 1, y + 10); c.stroke(); }
    ell(c, 22, -82, 7, 5.5, lo, 0, 0.4); ell(c, 30, -64, 4.5, 4, lo, 0); ell(c, 20, -46, 5.5, 4.5, lo, 0, -0.3);
  }
  ell(c, -8, -50, 22, 26, flash ? '#fff' : shade(c, -8, -50, 26, ['#fff', belly, hi]), 0);

  // the eye, with a heavy lid for a scowl
  const ex = -14, ey = -84;
  ell(c, ex, ey, 15, 15, '#fffdf3', 0);
  if (flash) {
    c.beginPath(); c.moveTo(ex - 8, ey - 6); c.lineTo(ex + 6, ey); c.lineTo(ex - 8, ey + 6);
    c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  } else {
    const iris = c.createRadialGradient(ex - 5, ey + 1, 1, ex - 5, ey + 1, 9);
    iris.addColorStop(0, '#f2ff9a'); iris.addColorStop(0.6, '#a8e03a'); iris.addColorStop(1, '#4f8f14');
    ell(c, ex - 5, ey + 1, 8.5, 9, iris, 2);
    ell(c, ex - 5, ey + 1, 2.4, 6.5, INK, 0);
    ell(c, ex - 2, ey - 3, 2.4, 2.4, '#fff', 0);
    c.save(); c.beginPath(); c.arc(ex, ey, 15, 0, TAU); c.clip();
    c.beginPath(); c.moveTo(ex - 18, ey - 3); c.lineTo(ex + 18, ey - 11); c.lineTo(ex + 18, ey - 20); c.lineTo(ex - 18, ey - 20); c.closePath();
    c.fillStyle = base; c.fill();
    c.beginPath(); c.moveTo(ex - 18, ey - 3); c.lineTo(ex + 18, ey - 11); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    c.restore();
  }
  ell(c, ex, ey, 15, 15, null, 4);
  c.beginPath(); c.moveTo(-34, -96); c.lineTo(-2, -106); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke();

  // mouth
  const open = eating ? Math.sin((o.chompT ?? t) * 14) * 0.5 + 0.5 : 0;
  if (open > 0.2) {
    ell(c, -22, -56, 15, 3 + open * 10, '#4a1530', 4);
    ell(c, -22, -52 + open * 3, 8, 3 + open * 3, '#e0607a', 0);
    c.fillStyle = '#fff';
    c.beginPath(); c.moveTo(-31, -56 - open * 7); c.lineTo(-27, -50 - open * 5); c.lineTo(-24, -56 - open * 9); c.fill();
    c.beginPath(); c.moveTo(-20, -56 - open * 9); c.lineTo(-16, -50 - open * 5); c.lineTo(-13, -56 - open * 7); c.fill();
  } else {
    c.beginPath(); c.moveTo(-38, -60); c.quadraticCurveTo(-22, -51, -6, -58); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    for (const fx of [-30, -15]) {
      c.beginPath(); c.moveTo(fx - 4, -56); c.lineTo(fx, -47); c.lineTo(fx + 4, -55.5); c.closePath();
      c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.5; c.stroke();
    }
  }
  // a plaster once it has taken a beating
  if (hp <= 0.3) {
    c.save(); c.translate(22, -98); c.rotate(-0.5);
    c.beginPath(); c.roundRect(-12, -4.5, 24, 9, 4); c.fillStyle = '#f2c99a'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.save(); c.rotate(Math.PI / 2); c.beginPath(); c.roundRect(-12, -4.5, 24, 9, 4); c.fill(); c.stroke(); c.restore();
    c.restore();
  }
  // arm with claws
  const ay2 = eating ? Math.sin((o.chompT ?? t) * 14) * 6 : step * 3;
  c.save(); c.translate(-42, -46 + ay2); c.rotate(-0.4);
  for (let i = 0; i < 3; i++) ell(c, -12, -5 + i * 5, 3.5, 2.4, '#f4e7c8', 2);
  ell(c, 0, 0, 13, 9, flash ? '#f6eeff' : shade(c, 0, 0, 13, [hi, base, lo]), 4);
  c.restore();
  c.restore();
}

// ---------- more helpers for the wider cast
const ratio = o => (o.max ? Math.max(0, o.hp / o.max) : (o.hurt ? 0.25 : 1));
function path(c, pts, close) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); if (close) c.closePath(); }
function stroke2(c, pts, w, col) {   // a coloured line with an ink outline
  c.lineCap = 'round'; c.lineJoin = 'round';
  path(c, pts); c.lineWidth = w + 6; c.strokeStyle = INK; c.stroke();
  path(c, pts); c.lineWidth = w; c.strokeStyle = col; c.stroke();
}
function curve2(c, x0, y0, cx, cy, x1, y1, w, col) {
  c.lineCap = 'round';
  for (const [lw, cl] of [[w + 6, INK], [w, col]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.lineWidth = lw; c.strokeStyle = cl; c.stroke(); }
}
function poly(c, pts, fill, lw = 4) { path(c, pts, true); if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } }
function glow(c, x, y, r, rgb, a = 0.7) {
  const g = c.createRadialGradient(x, y, 1, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
function blush(c, x, y, s = 1) { ell(c, x, y, 5 * s, 3 * s, 'rgba(255,120,130,.5)', 0); }
// an alien eye: glowing iris, slit pupil, optional scowling lid in the body colour
function alienEye(c, x, y, r, t, { iris = ['#f2ff9a', '#a8e03a', '#4f8f14'], lid = null, look = -1, phase = 0, slit = true } = {}) {
  if (((t + phase) % 4.1) < 0.12) { c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y + r * 0.5, x + r, y); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); return; }
  ell(c, x, y, r, r, '#fffdf3', 0);
  const ix = x + look * r * 0.3, ir = r * 0.58;
  const g = c.createRadialGradient(ix, y, 1, ix, y, ir);
  iris.forEach((col, i) => g.addColorStop(i / (iris.length - 1), col));
  ell(c, ix, y + r * 0.05, ir, ir * 1.04, g, Math.max(1.5, r * 0.13));
  if (slit) ell(c, ix, y + r * 0.05, ir * 0.28, ir * 0.78, INK, 0); else ell(c, ix, y, ir * 0.5, ir * 0.5, INK, 0);
  ell(c, ix + ir * 0.35, y - ir * 0.4, ir * 0.28, ir * 0.28, '#fff', 0);
  if (lid) {
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
    poly(c, [[x - r - 2, y - r * 0.2], [x + r + 2, y - r * 0.75], [x + r + 2, y - r - 3], [x - r - 2, y - r - 3]], lid, 0);
    path(c, [[x - r - 2, y - r * 0.2], [x + r + 2, y - r * 0.75]]); c.lineWidth = Math.max(2.5, r * 0.22); c.strokeStyle = INK; c.stroke();
    c.restore();
  }
  ell(c, x, y, r, r, null, Math.max(2.5, r * 0.25));
}
function hexPath(c, x, y, r) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.PI / 6; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
function cracks(c, pts, col = INK, lw = 2.5) { path(c, pts); c.lineWidth = lw; c.strokeStyle = col; c.lineJoin = 'miter'; c.stroke(); }
function walkPose(o, t) { const w = o.walk ?? t; return { w, step: Math.sin(w * 6), lift: -Math.abs(Math.cos(w * 6)) * 4 }; }
function biting(o, t) { const e = !!o.eat || (o.act || 0) > 0; return e ? Math.sin((o.chompT ?? t) * 14) * 0.5 + 0.5 : 0; }

// ==================================================================== BEASTS (face right)
function drawCow(c, t, o = {}) {
  shadow(c, 42);
  const a = o.act || 0, bob = Math.sin(t * 2.5), hurt = o.hurt;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const x of [-26, -12, 10, 24]) { ell(c, x, -14, 6.5, 12, '#f4efe6', 3.5); ell(c, x, -3, 7, 4.5, '#4a3a36', 3); }
  c.translate(0, -Math.abs(bob) * 1.2);
  curve2(c, -34, -46, -48, -40 + Math.sin(t * 3) * 5, -44, -24, 3, '#f4efe6');
  ell(c, -44, -22, 4.5, 6.5, '#4a3a36', 2.5);
  ell(c, -2, -40, 37, 23, shade(c, -2, -40, 38, hurt ? ['#fff', '#ffe1da', '#e6b4a8'] : ['#ffffff', '#f6f1e8', '#d6cbb9']));
  c.save(); c.beginPath(); c.ellipse(-2, -40, 35, 21, 0, 0, TAU); c.clip();
  ell(c, -18, -50, 13, 10, '#3b2f2c', 0, 0.3); ell(c, 8, -30, 11, 8, '#3b2f2c', 0); ell(c, -30, -28, 8, 7, '#3b2f2c', 0);
  c.restore();
  ell(c, 2, -17, 9, 5, '#f7a9b8', 3);
  // collar and bell
  curve2(c, 16, -48, 26, -34, 38, -42, 3, '#d9382c');
  c.save(); c.translate(27, -36); c.rotate(Math.sin(t * 3) * 0.3 + a * Math.sin(t * 20) * 0.4);
  poly(c, [[-5, 0], [5, 0], [7, 10], [-7, 10]], shade(c, 0, 4, 8, ['#fff4b0', '#ffc93c', '#c98a14']), 2.5); ell(c, 0, 11, 2, 2, INK, 0);
  c.restore();
  // head
  c.save(); c.translate(32, -56); c.rotate(Math.sin(t * 1.5) * 0.05 - a * 0.12);
  ell(c, -8, -20, 3, 6.5, '#f4e7c8', 2.5, -0.4); ell(c, 8, -21, 3, 6.5, '#f4e7c8', 2.5, 0.4);
  ell(c, -16, -10, 9, 4.5, '#f4efe6', 3, -0.3); ell(c, 15, -12, 9, 4.5, '#f4efe6', 3, 0.3);
  ell(c, 0, -4, 17, 17, shade(c, 0, -4, 18, ['#ffffff', '#f6f1e8', '#d8cfc0']));
  ell(c, -7, -13, 6, 5, '#3b2f2c', 0);
  ell(c, 9, 8, 14, 10, shade(c, 9, 8, 14, ['#ffd6dd', '#f5a3b3', '#d97c90']), 3.5);
  ell(c, 5, 7, 2, 3, '#7a3a48', 0); ell(c, 14, 7, 2, 3, '#7a3a48', 0);
  bigEye(c, -4, -9, t, 4, 5, 1, 0.4); bigEye(c, 7, -9, t, 4.5, 5.5, 1, 0.4);
  if (a > 0.2) { c.beginPath(); c.arc(9, 16, 4 * a + 1, 0, Math.PI); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); }
  c.restore();
  c.restore();
}

function drawOwl(c, t, o = {}) {
  shadow(c, 26);
  const a = o.act || 0, bob = Math.sin(t * 2), hurt = o.hurt;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const x of [-8, 8]) { c.beginPath(); c.moveTo(x - 5, -1); c.lineTo(x, -6); c.lineTo(x + 5, -1); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#6b7380'; c.stroke(); }
  c.translate(0, -Math.abs(bob) * 1.5);
  const wing = (dir) => {
    c.save(); c.translate(dir * 22, -44); c.rotate(dir * (0.15 + a * 0.9));
    ell(c, 0, 12, 10, 23, shade(c, 0, 8, 22, ['#ffffff', '#e4edf6', '#aebfd2']), 3.5);
    c.strokeStyle = '#7fb6e6'; c.lineWidth = 2.5; for (const y of [22, 28]) { c.beginPath(); c.moveTo(-6, y); c.lineTo(0, y + 5); c.lineTo(6, y); c.stroke(); }
    c.restore();
  };
  wing(-1);
  ell(c, 0, -42, 26, 33, shade(c, 0, -42, 34, hurt ? ['#fff', '#ffe6e0', '#e0b5ab'] : ['#ffffff', '#f2f6fa', '#c3d1df']));
  c.strokeStyle = 'rgba(60,72,95,.55)'; c.lineWidth = 2;
  for (const [x, y] of [[-12, -26], [0, -22], [12, -27], [-6, -16], [7, -15], [-15, -38], [15, -37]]) { c.beginPath(); c.moveTo(x - 3, y - 2); c.lineTo(x, y + 1); c.lineTo(x + 3, y - 2); c.stroke(); }
  ell(c, 2, -58, 21, 15, '#fbfdff', 0);
  for (const x of [-7, 11]) {
    if ((t % 4.3) < 0.12) { c.beginPath(); c.arc(x, -59, 6, 0.2, Math.PI - 0.2); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); continue; }
    ell(c, x, -59, 8, 8, '#fff', 2.5);
    ell(c, x + 1.5, -59, 6, 6, shade(c, x + 1.5, -59, 6, ['#fff6a0', '#ffc93c', '#e08a10']), 1.5);
    ell(c, x + 2, -59, 3, 3, INK, 0); ell(c, x + 3.5, -61, 1.4, 1.4, '#fff', 0);
  }
  c.beginPath(); c.moveTo(-14, -70 + a * 3); c.lineTo(-2, -67); c.moveTo(18, -70 + a * 3); c.lineTo(6, -67); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  poly(c, [[-1, -54], [5, -54], [2, -47]], '#4a4f5c', 2.5);
  wing(1);
  if (a > 0.1) {   // frost sparkles
    c.strokeStyle = `rgba(150,215,255,${a})`; c.lineWidth = 2.5;
    for (const [x, y, r] of [[40, -60, 6], [52, -44, 4.5], [36, -30, 4]]) for (let i = 0; i < 3; i++) { const an = i * Math.PI / 3 + t; c.beginPath(); c.moveTo(x - Math.cos(an) * r, y - Math.sin(an) * r); c.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); c.stroke(); }
  }
  c.restore();
}

function drawLlama(c, t, o = {}) {
  shadow(c, 34);
  const a = o.act || 0, bob = Math.sin(t * 2.2), hurt = o.hurt;
  const wool = (x, y, r) => shade(c, x, y, r, hurt ? ['#fff', '#ffe6dc', '#e6bfae'] : ['#fffaf0', '#f3e2c4', '#d3b88c']);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const x of [-22, -10, 8, 20]) { stroke2(c, [[x, -36], [x, -6]], 6, '#f0dcb8'); ell(c, x, -3, 5, 3.5, '#4a3a36', 2.5); }
  c.translate(0, -Math.abs(bob) * 1.2);
  ell(c, -32, -50, 7, 6, wool(-32, -50, 7), 3);
  const bumps = []; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU; bumps.push([-4 + Math.cos(an) * 26, -46 + Math.sin(an) * 15, 8]); } bumps.push([-4, -46, 25]);
  blob(c, bumps, wool(-4, -46, 30), 3.5);
  // woven blanket
  c.save(); c.beginPath(); c.ellipse(-4, -46, 30, 19, 0, 0, TAU); c.clip();
  const cols = ['#e8452e', '#ffc93c', '#2fb3a8', '#e8452e'];
  cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(-22, -66 + i * 5, 30, 5); });
  c.fillStyle = '#fff'; for (let x = -20; x < 8; x += 6) { c.beginPath(); c.moveTo(x, -51); c.lineTo(x + 3, -47); c.lineTo(x + 6, -51); c.fill(); }
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(-22, -66, 30, 20);
  // neck and head
  c.save(); c.translate(16, -54); c.rotate(-a * 0.12);
  c.beginPath(); c.roundRect(-8, -46, 16, 50, 8); c.fillStyle = wool(0, -30, 20); c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
  ell(c, -3, -66, 3.5, 10, wool(-3, -66, 10), 3, -0.25); ell(c, 6, -67, 3.5, 10, wool(6, -67, 10), 3, 0.25);
  ell(c, -4, -75, 3, 3, '#ff6b9a', 2); ell(c, 7, -76, 3, 3, '#2fb3a8', 2);
  ell(c, 4, -50, 13, 11, wool(4, -50, 13));
  ell(c, 14, -45, 9 + a * 2, 7 + a * 2, '#f7ead2', 3);
  c.beginPath(); c.moveTo(18, -46); c.lineTo(20, -44); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  bigEye(c, 6, -54, t, 3.8, 4.8, 1, 2.1);
  c.beginPath(); c.moveTo(3, -59); c.lineTo(1, -62); c.moveTo(6, -60); c.lineTo(6, -63); c.moveTo(9, -59); c.lineTo(11, -62); c.lineWidth = 1.8; c.stroke();
  if (a > 0.3) { ell(c, 30 + a * 10, -46, 3.5, 3, 'rgba(220,245,255,.95)', 2); ell(c, 38 + a * 12, -48, 2.5, 2, 'rgba(220,245,255,.95)', 1.5); }
  c.restore();
  c.restore();
}

function drawBee(c, x, y, s, t, dir = 1) {
  c.save(); c.translate(x, y); c.scale(s * dir, s);
  const fl = 0.6 + Math.abs(Math.sin(t * 40)) * 0.4;
  ell(c, -2, -8, 5, 7 * fl, 'rgba(255,255,255,.85)', 2, -0.4); ell(c, 3, -8, 4, 6 * fl, 'rgba(255,255,255,.85)', 2, 0.4);
  ell(c, 0, 0, 9, 7, '#ffd23c', 0);
  c.save(); c.beginPath(); c.ellipse(0, 0, 9, 7, 0, 0, TAU); c.clip(); c.fillStyle = INK; c.fillRect(-4, -8, 3, 16); c.fillRect(2, -8, 3, 16); c.restore();
  ell(c, 0, 0, 9, 7, null, 2.5);
  ell(c, 6, -1.5, 1.6, 1.6, INK, 0);
  c.restore();
}
function drawHive(c, t, o = {}) {
  shadow(c, 32);
  const a = o.act || 0, hurt = o.hurt;
  c.save(); c.lineJoin = 'round';
  c.fillStyle = '#9a6a3e'; c.strokeStyle = INK; c.lineWidth = 3;
  for (const x of [-20, 16]) { c.beginPath(); c.rect(x, -16, 5, 16); c.fill(); c.stroke(); }
  c.beginPath(); c.roundRect(-30, -22, 60, 8, 3); c.fill(); c.stroke();
  const straw = (y) => shade(c, 0, y, 30, hurt ? ['#ffe3b0', '#e8b26a', '#b57a3a'] : ['#ffe9a0', '#f0c14b', '#c98f22']);
  ell(c, 0, -86, 7, 5, straw(-86), 3);
  for (let i = 4; i >= 0; i--) {
    const y = -27 - i * 11, w = i === 4 ? 13 : 30 - i * 3.8;
    c.beginPath(); c.roundRect(-w, y - 7, w * 2, 13, 6.5); c.fillStyle = straw(y); c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(150,95,20,.45)'; c.lineWidth = 1.5; for (let x = -w + 6; x < w - 4; x += 7) { c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + 3, y + 3); c.stroke(); }
  }
  ell(c, 0, -29, 8, 6, '#3a2414', 2.5);
  ell(c, 18, -42, 3, 5, '#ffb020', 2);
  if (hurt) cracks(c, [[-14, -70], [-8, -60], [-12, -52]], INK);
  const n = 3 + Math.round(a * 3);
  for (let i = 0; i < n; i++) {
    const an = t * (2 + i * 0.2) + i * 2.1, x = Math.cos(an) * (30 + i * 3 + a * 14), y = -54 + Math.sin(an * 1.3) * 22;
    drawBee(c, x, y, 0.75, t + i, -Math.sin(an) > 0 ? 1 : -1);
  }
  c.restore();
}

function drawTortoise(c, t, o = {}) {
  shadow(c, 44);
  const a = o.act || 0, hp = ratio(o);
  c.save(); c.lineJoin = 'round';
  for (const x of [-26, -10, 10, 26]) ell(c, x, -8, 8, 9, '#a8b86a', 3);
  ell(c, -42, -16, 6, 3.5, '#a8b86a', 2.5);
  const hx = 40 + Math.sin(t * 1.2) * 2 - a * 12;
  ell(c, hx - 10, -20, 10, 7, '#b5c879', 3);
  ell(c, hx, -27, 12, 10, shade(c, hx, -27, 12, ['#d9e9a6', '#b5c879', '#86994c']));
  bigEye(c, hx + 3, -30, t, 3.4, 4.2, 1, 0.8);
  c.beginPath(); c.arc(hx + 6, -25, 3.5, 0.2, Math.PI - 0.6); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
  blush(c, hx - 1, -23, 0.7);
  c.beginPath(); c.moveTo(-40, -14); c.bezierCurveTo(-40, -70, 40, -70, 40, -14); c.closePath();
  c.fillStyle = shade(c, -4, -40, 44, ['#a9d982', '#5f9e45', '#356628']); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.save(); c.clip();
  c.fillStyle = 'rgba(255,230,150,.25)'; c.strokeStyle = 'rgba(30,55,20,.7)'; c.lineWidth = 3;
  for (const [x, y, r] of [[0, -42, 13], [-24, -30, 11], [24, -30, 11], [-14, -56, 9], [14, -56, 9]]) { hexPath(c, x, y, r); c.fill(); c.stroke(); }
  if (hp < 0.67) cracks(c, [[8, -62], [2, -50], [10, -42], [4, -30]], INK, 3);
  if (hp < 0.34) cracks(c, [[-30, -40], [-20, -34], [-26, -24], [-16, -18]], INK, 3);
  c.restore();
  c.beginPath(); c.roundRect(-44, -20, 88, 10, 5); c.fillStyle = '#d9b76a'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.restore();
}

function drawBear(c, t, o = {}) {
  shadow(c, 42);
  const a = o.act || 0, bob = Math.sin(t * 2), hurt = o.hurt;
  const fur = (x, y, r) => shade(c, x, y, r, hurt ? ['#d9a07a', '#a8704c', '#74472c'] : ['#b98559', '#8a5a36', '#5a361f']);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  ell(c, -14, -7, 13, 8, '#5a361f', 3.5); ell(c, 16, -7, 13, 8, '#5a361f', 3.5);
  c.translate(0, -Math.abs(bob) * 1.5);
  c.save(); c.translate(-26, -60); c.rotate(0.35); ell(c, 0, 10, 10, 20, fur(0, 6, 20)); c.restore();
  ell(c, 0, -52, 33, 42, fur(0, -52, 44));
  ell(c, 6, -44, 20, 27, '#d9b088', 0);
  // head
  ell(c, -12, -116, 8.5, 8.5, fur(-12, -116, 9), 3.5); ell(c, -12, -116, 4, 4, '#d9b088', 0);
  ell(c, 22, -114, 8.5, 8.5, fur(22, -114, 9), 3.5); ell(c, 22, -114, 4, 4, '#d9b088', 0);
  ell(c, 6, -98, 24, 21, fur(6, -98, 24));
  ell(c, 18, -90, 12, 9, '#e7c39a', 3);
  ell(c, 26, -94, 5.5, 4, INK, 0); ell(c, 25, -95.5, 1.6, 1.2, '#fff', 0);
  bigEye(c, 0, -104, t, 3.5, 4.4, 1, 0.6); bigEye(c, 14, -105, t, 3.8, 4.6, 1, 0.6);
  if (a > 0.3) { ell(c, 20, -84, 6, 3 + a * 3, '#7a2a2a', 2.5); c.fillStyle = '#fff'; c.fillRect(16, -86 - a * 3, 2.5, 3); c.fillRect(22, -86 - a * 3, 2.5, 3); }
  else { c.beginPath(); c.moveTo(26, -90); c.quadraticCurveTo(22, -84, 16, -86); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); }
  // swiping paw
  c.save(); c.translate(26, -64); c.rotate(-0.5 - a * 1.5);
  ell(c, 12, 0, 20, 11, fur(12, 0, 20));
  for (let i = 0; i < 3; i++) poly(c, [[30, -6 + i * 5], [38, -5 + i * 5], [30, -2 + i * 5]], '#f4e7c8', 2);
  c.restore();
  if (a > 0.3) { c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 4; for (const r of [52, 62]) { c.beginPath(); c.arc(26, -64, r, -1.9, -0.6); c.stroke(); } }
  c.restore();
}

function drawSkunk(c, t, o = {}) {
  shadow(c, 32);
  const a = o.act || 0, sway = Math.sin(t * 2) * 0.08;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  // the big tail, curled up behind
  c.save(); c.translate(-16, -22); c.rotate(sway - a * 0.2);
  const tail = []; for (let i = 0; i <= 8; i++) { const u = i / 8; tail.push([-10 - Math.sin(u * Math.PI) * 22 + u * 12, -u * 70, 9 + u * 8]); }
  blob(c, tail, shade(c, -16, -40, 50, ['#5a4f6a', '#2b2433', '#151019']), 3.5);
  c.beginPath(); c.moveTo(-10, -4); for (let i = 1; i <= 8; i++) { const u = i / 8; c.lineTo(-10 - Math.sin(u * Math.PI) * 22 + u * 12, -u * 70); }
  c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
  c.restore();
  for (const x of [-10, 10]) ell(c, x, -5, 6, 5, '#2b2433', 3);
  ell(c, 0, -26, 24, 18, shade(c, 0, -26, 24, ['#5a4f6a', '#2b2433', '#151019']));
  c.beginPath(); c.moveTo(-18, -36); c.quadraticCurveTo(0, -48, 16, -40); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke();
  ell(c, 12, -48, 5, 5, '#2b2433', 3);
  ell(c, 22, -34, 14, 13, shade(c, 22, -34, 14, ['#5a4f6a', '#2b2433', '#151019']));
  ell(c, 21, -45, 3, 7, '#fff', 0);
  ell(c, 33, -30, 8, 6, '#3a3046', 3); ell(c, 40, -31, 3.2, 2.6, '#ff9bb0', 0);
  bigEye(c, 25, -37, t, 3.8, 4.6, 1, 1.7);
  blush(c, 18, -29, 0.8);
  if (a > 0.05) {
    c.globalAlpha = Math.min(1, a * 1.4);
    for (let i = 0; i < 5; i++) { const x = 30 + i * 13 + a * 8, y = -40 + Math.sin(t * 3 + i) * 8; glow(c, x, y, 16, '150,215,80', 0.6); ell(c, x, y, 8, 7, 'rgba(170,225,100,.75)', 0); }
    c.globalAlpha = 1;
  }
  c.restore();
}

function drawMole(c, t, o = {}) {
  const a = o.act || 0;               // a = 1 when the trap is set and the mole has ducked down
  const peek = Math.max(0, Math.sin(t * 0.9) - 0.6) * 2.5;
  const rise = 26 * a * (1 - peek);
  c.save(); c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-40, 0); c.bezierCurveTo(-32, -34, 32, -34, 40, 0); c.closePath();
  c.fillStyle = shade(c, 0, -14, 40, ['#c79a66', '#8d6238', '#5e3f22']); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  for (const [x, y] of [[-24, -8], [20, -6], [28, -12], [-12, -4]]) ell(c, x, y, 3.5, 2.5, '#6e4a2a', 0);
  ell(c, 0, -22, 19, 7, '#3a2414', 3);
  c.save(); c.beginPath(); c.rect(-30, -120, 60, 99); c.clip(); c.translate(0, rise);
  ell(c, 0, -42, 17, 22, shade(c, 0, -42, 20, ['#9a8aa0', '#5e5266', '#3a3044']));
  ell(c, 4, -36, 10, 12, 'rgba(180,165,190,.45)', 0);
  ell(c, 14, -48, 7, 5.5, '#ff9bb0', 3); ell(c, 19, -48, 2, 2, '#e0607a', 0);
  for (const x of [-4, 7]) { c.beginPath(); c.arc(x, -54, 3, Math.PI + 0.3, -0.3); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); }
  blush(c, 0, -46, 0.7);
  ell(c, -14, -26, 8, 6, '#ffb3c0', 3, 0.4); ell(c, 14, -26, 8, 6, '#ffb3c0', 3, -0.4);
  c.restore();
  ell(c, 0, -20, 20, 4.5, '#8d6238', 0);
  if (a > 0.5) { c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '900 14px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText('!', 0, -36); }
  c.restore();
}

function drawRooster(c, t, o = {}) {
  shadow(c, 32);
  const a = o.act || 0, bob = Math.sin(t * 3.5);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = 6.5;
  const legs = () => { c.beginPath(); for (const x of [-8, 9]) { c.moveTo(x, -18); c.lineTo(x + 1, -2); c.moveTo(x - 6, 0); c.lineTo(x + 1, -2); c.lineTo(x + 8, 0); } c.stroke(); };
  legs(); c.strokeStyle = '#f29a1c'; c.lineWidth = 3.5; legs();
  c.translate(0, -4 - Math.abs(bob) * 1.5);
  // sweeping tail
  const tails = [['#1f6b5a', -1.9], ['#2b3f8a', -1.6], ['#1d1a2a', -1.3], ['#2b8a6a', -1.0]];
  tails.forEach(([col, an], i) => { c.save(); c.translate(-22, -44); c.rotate(an + Math.sin(t * 2 + i) * 0.05); ell(c, 0, -22, 7, 26, col, 3.5); ell(c, -1, -28, 2, 14, 'rgba(255,255,255,.25)', 0); c.restore(); });
  ell(c, 0, -38, 28, 24, shade(c, 0, -38, 30, ['#ff9a5a', '#d9502a', '#8f2a16']));
  ell(c, 10, -32, 14, 14, '#3a2a2a', 0);
  c.save(); c.translate(-6, -42); c.rotate(bob * 0.05); ell(c, 0, 6, 16, 10, shade(c, 0, 6, 16, ['#ffcf6a', '#e08a2a', '#9a5214']), 3.5); c.restore();
  // neck hackles and head, tipped up to crow
  c.save(); c.translate(14, -60); c.rotate(-a * 0.5);
  ell(c, 0, 6, 14, 14, shade(c, 0, 6, 14, ['#ffe08a', '#f0a830', '#b56a14']), 3.5);
  const red = shade(c, 2, -24, 12, ['#ff8a6a', '#e8452e', '#b52c1c']);
  ell(c, -6, -22, 6, 8, red, 3); ell(c, 2, -26, 7, 10, red, 3); ell(c, 10, -23, 6, 8, red, 3); ell(c, 15, -17, 5, 6, red, 3);
  ell(c, 4, -8, 14, 13, shade(c, 4, -8, 14, ['#ffb070', '#e8662e', '#a83a16']));
  const open = a > 0.2 ? 5 : 0;
  poly(c, [[16, -12], [28, -8 - open * 0.3], [16, -6]], '#ffb627', 2.5);
  if (open) poly(c, [[16, -5], [25, -1], [16, -2]], '#e8870c', 2.5);
  ell(c, 16, 2, 4, 7, red, 2.5);
  bigEye(c, 9, -11, t, 4, 5, 1, 0.9);
  if (a > 0.2) { c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 3.5; for (const r of [14, 22, 30]) { c.beginPath(); c.arc(28, -8, r, -0.6, 0.6); c.stroke(); } }
  c.restore();
  c.restore();
}

function drawGoat(c, t, o = {}) {
  shadow(c, 38);
  const a = o.act || 0, bob = Math.sin(t * 2.4), hurt = o.hurt;
  const coat = (x, y, r) => shade(c, x, y, r, hurt ? ['#fff', '#ffe3dc', '#dcb6aa'] : ['#ffffff', '#e9e6e2', '#b7b0a8']);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.translate(a * 10, 0);
  for (const x of [-22, -10, 10, 22]) { stroke2(c, [[x, -30], [x, -5]], 5.5, '#e9e6e2'); ell(c, x, -3, 4.5, 3, '#3b3433', 2.5); }
  c.translate(0, -Math.abs(bob) * 1.2);
  poly(c, [[-30, -46], [-40, -54], [-34, -42]], '#e9e6e2', 3);
  ell(c, -2, -40, 31, 19, coat(-2, -40, 32));
  c.save(); c.beginPath(); c.ellipse(-2, -40, 29, 17, 0, 0, TAU); c.clip(); ell(c, -2, -28, 26, 8, 'rgba(150,140,130,.3)', 0); c.restore();
  // head lowers for the butt
  c.save(); c.translate(28, -54); c.rotate(0.15 + a * 0.6);
  stroke2(c, [[-8, 6], [0, -4]], 12, '#e9e6e2');
  const hornCol = shade(c, -4, -22, 12, ['#fff6e0', '#d9c49a', '#8f7a52']);
  c.beginPath(); c.moveTo(-2, -12); c.bezierCurveTo(-14, -30, -30, -16, -18, -6); c.bezierCurveTo(-22, -14, -12, -20, -6, -8); c.closePath();
  c.fillStyle = hornCol; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
  ell(c, -10, -6, 9, 4, '#e9e6e2', 3, -0.5);
  ell(c, 4, -4, 13, 12, coat(4, -4, 14));
  ell(c, 14, 2, 8, 7, '#d8d0c8', 3);
  ell(c, 18, 0, 1.8, 2.5, INK, 0);
  poly(c, [[8, 8], [14, 8], [10, 20]], '#cfc7bd', 3);
  bigEye(c, 6, -7, t, 3.8, 4.4, 1, 1.1);
  c.beginPath(); c.moveTo(1, -12 + a); c.lineTo(10, -11 - a * 2); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
  c.restore();
  if (a > 0.3) { c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 3; for (const y of [-60, -48, -36]) { c.beginPath(); c.moveTo(-54, y); c.lineTo(-40, y); c.stroke(); } }
  c.restore();
}

function drawGlowbug(c, t, o = {}) {
  const a = o.act || 0, y = -54 + Math.sin(t * 2) * 6, pulse = 0.6 + 0.4 * Math.sin(t * 4) + a * 0.4;
  shadow(c, 18);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = INK; c.lineWidth = 5; for (const [x0, x1, h] of [[-8, -12, 18], [-2, 0, 24], [4, 10, 16]]) { c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo(x0, -h * 0.6, x1, -h); c.stroke(); }
  c.strokeStyle = '#5aab41'; c.lineWidth = 2.5; for (const [x0, x1, h] of [[-8, -12, 18], [-2, 0, 24], [4, 10, 16]]) { c.beginPath(); c.moveTo(x0, 0); c.quadraticCurveTo(x0, -h * 0.6, x1, -h); c.stroke(); }
  glow(c, -12, y + 6, 40 * pulse, '230,255,120', 0.55);
  const fl = Math.abs(Math.sin(t * 30));
  ell(c, -4, y - 14, 12, 6 * (0.5 + fl * 0.5), 'rgba(225,240,255,.75)', 2.5, -0.5);
  ell(c, 4, y - 14, 10, 5 * (0.5 + fl * 0.5), 'rgba(225,240,255,.75)', 2.5, 0.4);
  ell(c, -13, y + 6, 13, 11, shade(c, -13, y + 6, 13, ['#ffffd0', '#e8ff6a', '#9fd12a']));
  c.strokeStyle = 'rgba(60,90,20,.4)'; c.lineWidth = 2; for (const x of [-17, -10]) { c.beginPath(); c.moveTo(x, y - 3); c.lineTo(x - 1, y + 15); c.stroke(); }
  ell(c, 3, y - 1, 10, 9, shade(c, 3, y - 1, 10, ['#7a6a9a', '#4a3a6a', '#2a1f40']));
  c.strokeStyle = INK; c.lineWidth = 2.5; for (const x of [-2, 4, 9]) { c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x - 2, y + 13); c.stroke(); }
  ell(c, 15, y - 6, 9, 8, shade(c, 15, y - 6, 9, ['#5a4a7a', '#2c2236', '#18121e']));
  c.beginPath(); c.moveTo(16, y - 13); c.quadraticCurveTo(18, y - 26, 26, y - 28); c.moveTo(19, y - 12); c.quadraticCurveTo(26, y - 22, 32, y - 20); c.lineWidth = 2.5; c.stroke();
  ell(c, 26, y - 28, 2.5, 2.5, '#e8ff6a', 1.5); ell(c, 32, y - 20, 2.5, 2.5, '#e8ff6a', 1.5);
  bigEye(c, 18, y - 7, t, 3.6, 4.2, 1, 2.6);
  c.restore();
}

// ==================================================================== ALIENS (face left)
function alienLegs(c, step, col, x0 = -14, x1 = 12, h = 12) {
  for (const [x, s] of [[x1, 1], [x0, -1]]) { ell(c, x - s * step * 6, -h, 10, h + 1, col); for (let i = 0; i < 3; i++) ell(c, x - s * step * 6 - 8 + i * 4.5, -1, 2.3, 3, '#f4e7c8', 1.8, 0.5); }
}
function chompMouth(c, x, y, w, open, inside = '#4a1530') {
  if (open > 0.2) {
    ell(c, x, y, w, 3 + open * 9, inside, 3.5);
    ell(c, x, y + 3 + open * 3, w * 0.5, 2 + open * 3, '#e0607a', 0);
    c.fillStyle = '#fff';
    for (const dx of [-w * 0.5, w * 0.2]) { c.beginPath(); c.moveTo(x + dx - 3, y - open * 7); c.lineTo(x + dx, y - open * 3 + 3); c.lineTo(x + dx + 3, y - open * 8); c.fill(); }
  } else {
    c.beginPath(); c.moveTo(x - w, y - 3); c.quadraticCurveTo(x, y + 5, x + w, y - 2); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    for (const dx of [-w * 0.5, w * 0.4]) poly(c, [[x + dx - 3.5, y], [x + dx, y + 7], [x + dx + 3.5, y]], '#fff', 2);
  }
}

function drawDomehead(c, t, o = {}) {
  const { step, lift } = walkPose(o, t), hp = ratio(o), flash = (o.hit || 0) > 0.3, open = biting(o, t);
  const skin = flash ? '#f2fff0' : shade(c, 0, -46, 34, ['#c9ffa6', '#5fcf6a', '#2a8044']);
  shadow(c, 38);
  alienLegs(c, step, '#2a7040');
  c.save(); c.translate(0, lift); c.rotate(step * 0.03);
  ell(c, 0, -44, 27, 32, skin);
  ell(c, 16, -50, 5, 4, 'rgba(20,90,40,.5)', 0); ell(c, 20, -36, 3.5, 3, 'rgba(20,90,40,.5)', 0);
  ell(c, -6, -40, 15, 19, flash ? '#fff' : 'rgba(230,255,200,.55)', 0);
  ell(c, -26, -42, 10, 7, skin, 3.5, -0.4);
  ell(c, 0, -72, 24, 6, shade(c, 0, -74, 24, ['#ffffff', '#c3ccd8', '#7c8798']), 3.5);
  // head inside the glass
  ell(c, -2, -90, 18, 16, skin);
  stroke2(c, [[-6, -104], [-10, -116]], 2.5, '#5fcf6a'); ell(c, -10, -118, 3.5, 3.5, '#e8ff6a', 2);
  stroke2(c, [[4, -104], [8, -115]], 2.5, '#5fcf6a'); ell(c, 8, -117, 3.5, 3.5, '#e8ff6a', 2);
  alienEye(c, -11, -92, 7, t, { iris: ['#ffe0f0', '#ff6bb5', '#a8226a'], phase: 0.3 });
  alienEye(c, 3, -94, 6, t, { iris: ['#ffe0f0', '#ff6bb5', '#a8226a'], phase: 0.5 });
  chompMouth(c, -6, -80, 7, open);
  if (hp > 0.25) {
    ell(c, -2, -92, 28, 28, 'rgba(190,235,255,.28)', 4);
    c.beginPath(); c.arc(-2, -92, 22, 3.5, 4.4); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
    if (hp < 0.6) { cracks(c, [[8, -116], [2, -104], [10, -98], [4, -88]], '#fff', 3); cracks(c, [[8, -116], [2, -104], [10, -98], [4, -88]], INK, 1.2); }
  } else {
    for (const [x, y, r] of [[-30, -100, 0.4], [22, -82, -0.6]]) poly(c, [[x, y], [x + 6, y - 8], [x + 9, y + 2]], 'rgba(190,235,255,.5)', 2);
  }
  c.restore();
}

function drawZipper(c, t, o = {}) {
  const hp = ratio(o), flash = (o.hit || 0) > 0.3, hov = -16 + Math.sin(t * 6) * 3, a = o.act || 0;
  shadow(c, 30);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  glow(c, 0, hov + 10, 34, '120,230,255', 0.45);
  // jet flame at the back
  const fl = 10 + Math.sin(t * 40) * 4 + a * 8;
  poly(c, [[30, hov - 4], [42 + fl * 1.6, hov], [30, hov + 4]], '#ffc93c', 2.5);
  poly(c, [[30, hov - 2], [38 + fl, hov], [30, hov + 2]], '#fff4b0', 0);
  c.beginPath(); c.roundRect(-36, hov - 6, 70, 11, 5.5);
  c.fillStyle = shade(c, -10, hov - 4, 36, ['#ffb27a', '#ff6a2a', '#b23a10']); c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#fff'; c.fillRect(-14, hov - 3, 8, 3); c.fillRect(-2, hov - 3, 8, 3);
  if (hp < 0.5) cracks(c, [[10, hov - 6], [14, hov], [10, hov + 5]], INK, 2.5);
  // rider leaning into the wind
  c.save(); c.translate(0, hov - 4); c.rotate(-0.2);
  const skin = flash ? '#fff0fa' : shade(c, 0, -34, 22, ['#ffc2e6', '#ff6bb5', '#b02a76']);
  stroke2(c, [[-6, 0], [-8, -18]], 4, '#d94a96'); stroke2(c, [[8, 0], [6, -18]], 4, '#d94a96');
  ell(c, 0, -30, 13, 17, skin);
  curve2(c, 6, -44, 30, -50 + Math.sin(t * 9) * 5, 44, -40 + Math.sin(t * 7) * 6, 4, '#ffc93c');
  ell(c, -18, -30, 8, 5, skin, 3, 0.4);
  ell(c, -4, -58, 17, 15, skin);
  stroke2(c, [[-20, -62], [14, -62]], 4, '#3a3a4a');
  for (const x of [-13, 1]) { ell(c, x, -61, 6.5, 6, shade(c, x, -61, 7, ['#e6fbff', '#6fe0ff', '#1f8ab0']), 3); ell(c, x - 2, -63, 2, 1.6, '#fff', 0); }
  c.beginPath(); c.moveTo(-14, -48); c.quadraticCurveTo(-8, -44, -2, -49); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  c.restore();
  c.restore();
}

function drawSplitter(c, t, o = {}) {
  const { step, lift } = walkPose(o, t), hp = ratio(o), flash = (o.hit || 0) > 0.3, open = biting(o, t), a = o.act || 0;
  const wob = Math.sin(t * 5) * 0.05;
  shadow(c, 38);
  c.save(); c.lineJoin = 'round';
  c.translate(0, lift * 0.5); c.scale(1 + wob, 1 - wob);
  const pinch = (1 - hp) * 10 + a * 6;   // it starts to pinch in the middle as it weakens
  c.beginPath();
  c.moveTo(-32, -4); c.bezierCurveTo(-46, -50, -26, -96, 0, -96); c.bezierCurveTo(26, -96, 46, -50, 32, -4);
  c.quadraticCurveTo(0, 4, -32, -4); c.closePath();
  const jelly = c.createLinearGradient(0, -96, 0, 0);
  jelly.addColorStop(0, flash ? 'rgba(255,255,255,.9)' : 'rgba(150,250,255,.85)'); jelly.addColorStop(1, flash ? 'rgba(255,255,255,.9)' : 'rgba(40,170,210,.85)');
  c.fillStyle = jelly; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  if (pinch > 1) { c.beginPath(); c.moveTo(0, -96); c.quadraticCurveTo(pinch * 0.6, -50, 0, -2); c.lineWidth = 2.5; c.strokeStyle = 'rgba(20,80,110,.6)'; c.stroke(); }
  // two nuclei, which become two blobs
  for (const [x, y, ph] of [[-12, -50, 0], [12, -46, 1]]) {
    ell(c, x + Math.sin(t * 2 + ph) * 2, y + 12, 7, 7, 'rgba(20,110,150,.35)', 0);
    alienEye(c, x - 2, y - 14, 8, t, { iris: ['#ffffff', '#ffd23c', '#d98a10'], phase: ph, look: -1 });
  }
  chompMouth(c, -4, -24, 10, open);
  ell(c, -18, -80, 6, 10, 'rgba(255,255,255,.5)', 0, 0.4);
  for (const [x, y] of [[20, -70], [-24, -30], [18, -20]]) ell(c, x + Math.sin(t * 3 + x) * 2, y, 2.5, 2.5, 'rgba(255,255,255,.6)', 0);
  c.restore();
}

function drawShieldbearer(c, t, o = {}) {
  const { step, lift } = walkPose(o, t), hp = ratio(o), flash = (o.hit || 0) > 0.3, open = biting(o, t);
  const skin = flash ? '#eef6ff' : shade(c, 0, -56, 40, ['#a8d4ff', '#4a8ee8', '#22489a']);
  shadow(c, 42);
  alienLegs(c, step, '#26489a', -16, 14, 13);
  c.save(); c.translate(0, lift); c.rotate(step * 0.025);
  for (const x of [-10, 10]) { stroke2(c, [[x, -98], [x * 1.6, -116]], 3, '#4a8ee8'); ell(c, x * 1.6, -118, 4, 4, '#ff6bb5', 2); }
  c.beginPath(); c.roundRect(-28, -100, 56, 88, 26); c.fillStyle = skin; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.roundRect(-24, -40, 48, 10, 4); c.fillStyle = '#ffc93c'; c.fill(); c.lineWidth = 3; c.stroke();
  ell(c, 0, -35, 5, 5, '#ff6a2a', 2);
  alienEye(c, -8, -76, 13, t, { lid: flash ? null : '#4a8ee8', iris: ['#fff2c0', '#ff9a2a', '#b2400a'] });
  chompMouth(c, -10, -54, 9, open);
  // energy shield, held out front
  if (hp > 0.15) {
    c.save(); c.translate(-44, -54);
    const flick = hp < 0.5 && Math.sin(t * 25) > 0.6 ? 0.4 : 1;
    c.globalAlpha = flick;
    glow(c, 0, 0, 48, '110,230,255', 0.4);
    c.beginPath(); c.moveTo(0, -40); c.lineTo(12, -28); c.lineTo(12, 28); c.lineTo(0, 40); c.lineTo(-12, 28); c.lineTo(-12, -28); c.closePath();
    c.fillStyle = 'rgba(130,235,255,.35)'; c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#7fefff'; c.stroke();
    c.strokeStyle = 'rgba(200,250,255,.6)'; c.lineWidth = 1.5;
    for (let y = -24; y <= 24; y += 12) { hexPath(c, 0, y, 6); c.stroke(); }
    const sweep = ((t * 40) % 90) - 45; c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-10, sweep, 20, 4);
    if (hp < 0.5) cracks(c, [[-8, -18], [0, -6], [-4, 6], [6, 16]], '#fff', 2);
    c.restore();
  }
  ell(c, -32, -56, 8, 10, skin, 3.5);
  c.restore();
}

function drawHopper(c, t, o = {}) {
  const hp = ratio(o), flash = (o.hit || 0) > 0.3, a = o.act || 0;
  const ph = (t * 1.6) % 1, air = Math.max(0, Math.sin(ph * Math.PI)) * (24 + a * 30), squash = ph > 0.85 || ph < 0.1 ? 1 : 0;
  shadow(c, 30 - air * 0.3);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  const skin = flash ? '#fff8ec' : shade(c, 0, -56, 30, ['#ffe0a0', '#ffa83a', '#c25a10']);
  // coiled spring legs
  const top = -30 - air, comp = squash ? 0.6 : 1;
  for (const x of [-10, 10]) {
    const pts = []; for (let i = 0; i <= 8; i++) pts.push([x + (i % 2 ? 5 : -5), top + (i / 8) * (30 * comp)]);
    pts[0][0] = x; stroke2(c, pts, 3, '#c0c8d6');
    ell(c, x - 3, top + 30 * comp + 2, 10, 4.5, '#6a3a8a', 3);
  }
  c.translate(0, -air + (squash ? 4 : 0)); c.scale(1 + squash * 0.08, 1 - squash * 0.08);
  ell(c, 0, -54, 22, 26, skin);
  for (const [x, y] of [[10, -64], [14, -48], [4, -40]]) ell(c, x, y, 4, 3.5, 'rgba(150,60,10,.45)', 0);
  ell(c, -6, -48, 12, 15, flash ? '#fff' : 'rgba(255,245,215,.6)', 0);
  for (const [x, ph2] of [[-12, 0], [6, 0.4]]) { stroke2(c, [[x, -74], [x - 2, -90]], 3, '#ffa83a'); alienEye(c, x - 2, -94, 8, t, { phase: ph2, iris: ['#e8ffe0', '#3ad17a', '#127a40'] }); }
  c.beginPath(); c.moveTo(-18, -56); c.quadraticCurveTo(-10, -48, -2, -55); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  ell(c, -22, -40, 7, 5, skin, 3, 0.5);
  if (hp < 0.5) poly(c, [[14, -76], [24, -80], [20, -70]], '#f2c99a', 2);
  c.restore();
}

function drawBlinker(c, t, o = {}) {
  const { step, lift } = walkPose(o, t), flash = (o.hit || 0) > 0.3, a = o.act || 0;
  const skin = flash ? '#f6f0ff' : shade(c, 0, -70, 44, ['#d6c2ff', '#7a5ae8', '#3a238a']);
  shadow(c, 30);
  const body = (alpha, dx) => {
    c.save(); c.globalAlpha = alpha; c.translate(dx, 0); c.lineJoin = 'round';
    stroke2(c, [[-8, -40], [-10 - step * 6, -4]], 5, '#3a238a'); stroke2(c, [[8, -40], [10 + step * 6, -4]], 5, '#3a238a');
    c.translate(0, lift);
    ell(c, 0, -62, 15, 30, skin);
    stroke2(c, [[-10, -80], [-30, -60], [-34, -40]], 4, '#7a5ae8');
    ell(c, -1, -106, 17, 17, skin);
    alienEye(c, -9, -110, 6.5, t, { iris: ['#ffffff', '#5fe0ff', '#1f7ab0'], slit: false });
    alienEye(c, 5, -112, 6, t, { iris: ['#ffffff', '#5fe0ff', '#1f7ab0'], slit: false, phase: 0.2 });
    alienEye(c, -3, -97, 5, t, { iris: ['#ffffff', '#5fe0ff', '#1f7ab0'], slit: false, phase: 0.4 });
    c.beginPath(); c.moveTo(-12, -89); c.lineTo(4, -90); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    stroke2(c, [[8, -80], [20, -62], [16, -44]], 4, '#7a5ae8');
    c.restore();
  };
  if (a > 0.05) body(0.25 * a, 26 * a);
  body(1 - a * 0.65, 0);
  // electric crackle
  const k = Math.floor(t * 12);
  c.strokeStyle = '#bff4ff'; c.lineWidth = 2.5; c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const r = ((k * 7 + i * 13) % 17) / 17, ang = r * TAU, x = Math.cos(ang) * 30, y = -70 + Math.sin(ang) * 46;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y - 5); c.lineTo(x + 3, y + 2); c.lineTo(x + 10, y - 2); c.stroke();
  }
}

function drawCloaker(c, t, o = {}) {
  const a = o.act || 0, flash = (o.hit || 0) > 0.3, hov = Math.sin(t * 2.5) * 4;
  const seen = Math.max(a, flash ? 1 : 0), alpha = 0.22 + seen * 0.78 + Math.sin(t * 3) * 0.05;
  shadow(c, 28 * (0.5 + seen * 0.5));
  c.save(); c.translate(0, -6 + hov); c.lineJoin = 'round';
  c.globalAlpha = alpha;
  c.beginPath(); c.moveTo(-26, -14);
  c.bezierCurveTo(-34, -70, -18, -100, 0, -100); c.bezierCurveTo(18, -100, 34, -70, 26, -14);
  for (let i = 0; i <= 6; i++) { const x = 26 - i * (52 / 6), y = -14 + (i % 2 ? 8 : 0) + Math.sin(t * 6 + i) * 3; c.lineTo(x, y); }
  c.closePath();
  const g = c.createLinearGradient(0, -100, 0, 0); g.addColorStop(0, '#c2fff0'); g.addColorStop(1, '#3ab89a');
  c.fillStyle = g; c.fill();
  c.setLineDash(seen > 0.5 ? [] : [6, 6]); c.lineDashOffset = -t * 20; c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); c.setLineDash([]);
  stroke2(c, [[-22, -60], [-36, -48 + Math.sin(t * 4) * 4]], 4, '#7fe0c8');
  c.globalAlpha = 1;
  glow(c, -12, -72, 14, '255,90,200', 0.5); glow(c, 4, -73, 14, '255,90,200', 0.5);
  alienEye(c, -12, -72, 7, t, { iris: ['#ffe0f6', '#ff4fc0', '#9a1070'], lid: seen > 0.5 ? '#7fe0c8' : null });
  alienEye(c, 4, -73, 7, t, { iris: ['#ffe0f6', '#ff4fc0', '#9a1070'], lid: seen > 0.5 ? '#7fe0c8' : null, phase: 0.2 });
  if (seen > 0.5) { c.beginPath(); c.arc(-4, -52, 6, 3.6, 5.8); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  c.restore();
}

function drawGobbler(c, t, o = {}) {
  const { step, lift } = walkPose(o, t), hp = ratio(o), flash = (o.hit || 0) > 0.3, open = biting(o, t);
  shadow(c, 60);
  const skin = flash ? '#fff0f4' : shade(c, 0, -80, 64, ['#ff9ab8', '#d9306a', '#7a1236']);
  for (const [x, s] of [[24, 1], [-22, -1]]) { ell(c, x - s * step * 6, -16, 17, 18, '#7a1236'); for (let i = 0; i < 3; i++) ell(c, x - s * step * 6 - 12 + i * 6, -1, 3, 4, '#f4e7c8', 2, 0.5); }
  c.save(); c.translate(0, lift * 1.4); c.rotate(step * 0.02); c.lineJoin = 'round';
  ell(c, 0, -80, 54, 62, skin);
  // rocky plates on its back
  for (const [x, y, r] of [[22, -126, 15], [40, -102, 13], [-4, -136, 12], [46, -74, 11]]) { hexPath(c, x, y, r); c.fillStyle = shade(c, x, y, r, ['#d8d4e0', '#8e889c', '#565066']); c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); }
  // three small eyes
  alienEye(c, -28, -116, 6.5, t, { lid: '#d9306a' }); alienEye(c, -14, -124, 6, t, { lid: '#d9306a', phase: 0.3 }); alienEye(c, -38, -104, 5.5, t, { lid: '#d9306a', phase: 0.6 });
  // the huge mouth
  const mo = 6 + open * 26;
  c.beginPath(); c.ellipse(-20, -70, 32, mo, 0, 0, TAU); c.fillStyle = '#3a0a1a'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  if (open > 0.1) ell(c, -20, -70 + mo * 0.5, 18, mo * 0.4, '#e0607a', 0);
  c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2;
  for (let i = 0; i < 6; i++) { const x = -44 + i * 9.5; poly(c, [[x, -70 - mo + 2], [x + 4.5, -70 - mo + 12], [x + 9, -70 - mo + 2]], '#fff', 2); poly(c, [[x, -70 + mo - 2], [x + 4.5, -70 + mo - 11], [x + 9, -70 + mo - 2]], '#fff', 2); }
  c.save(); c.translate(-50, -40 + step * 3); c.rotate(-0.3); ell(c, 0, 0, 16, 12, skin); for (let i = 0; i < 3; i++) ell(c, -14, -6 + i * 6, 4, 3, '#f4e7c8', 2); c.restore();
  if (hp < 0.4) { c.beginPath(); c.roundRect(8, -150, 26, 9, 4); c.fillStyle = '#f2c99a'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); }
  c.restore();
}

function drawSaucer(c, t, o = {}) {
  const hp = ratio(o), flash = (o.hit || 0) > 0.3, a = o.act || 0, y = -78 + Math.sin(t * 3) * 6, tilt = Math.sin(t * 1.7) * 0.06;
  c.save(); c.globalAlpha = 0.6; shadow(c, 26); c.restore();
  c.save(); c.translate(0, y); c.rotate(tilt); c.lineJoin = 'round';
  if (a > 0.05) { c.globalAlpha = a * 0.6; const g = c.createLinearGradient(0, 0, 0, 78); g.addColorStop(0, '#e8ff9a'); g.addColorStop(1, 'rgba(232,255,154,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-10, 4); c.lineTo(10, 4); c.lineTo(28, 78); c.lineTo(-28, 78); c.fill(); c.globalAlpha = 1; }
  // dome with a pilot
  ell(c, 0, -8, 20, 18, 'rgba(190,235,255,.35)', 0);
  ell(c, 0, -6, 11, 10, flash ? '#fff' : shade(c, 0, -6, 11, ['#d8ffb0', '#7fd84a', '#3a8a1e']), 3);
  alienEye(c, -3, -8, 5.5, t, { iris: ['#fff2c0', '#ff9a2a', '#b2400a'] });
  stroke2(c, [[2, -16], [6, -24]], 2, '#7fd84a'); ell(c, 6, -25, 2.5, 2.5, '#ff6bb5', 1.5);
  c.beginPath(); c.ellipse(0, -8, 20, 18, 0, Math.PI, TAU); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.arc(-4, -10, 13, 3.6, 4.4); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
  ell(c, 0, 0, 40, 11, shade(c, -8, -4, 42, ['#ffffff', '#b9c3d2', '#5c667a']));
  ell(c, 0, 4, 22, 5, '#3a4254', 2.5);
  for (let i = 0; i < 5; i++) { const on = Math.floor(t * 6 + i) % 2; ell(c, -26 + i * 13, 1, 3.5, 3, on ? ['#ff6bb5', '#ffd23c', '#5fe0ff'][i % 3] : '#5c667a', 2); }
  if (hp < 0.5) { c.fillStyle = 'rgba(80,80,90,.6)'; for (let i = 0; i < 3; i++) ell(c, 30 + i * 8, -6 - i * 7 - (t * 20 % 8), 4 + i, 4 + i, 'rgba(90,90,100,.5)', 0); }
  c.restore();
}

function drawGrabbler(c, t, o = {}) {
  const hp = ratio(o), flash = (o.hit || 0) > 0.3, a = o.act || 0, hov = Math.sin(t * 2) * 4;
  shadow(c, 40);
  const skin = flash ? '#effffd' : shade(c, 6, -74, 36, ['#9ff5e8', '#2fb3a8', '#136a64']);
  c.save(); c.translate(0, hov); c.lineJoin = 'round'; c.lineCap = 'round';
  // tentacles
  for (let i = 0; i < 5; i++) {
    const x0 = -16 + i * 8, ph = t * 3 + i;
    curve2(c, x0, -48, x0 + Math.sin(ph) * 10, -24, x0 + 6 + Math.sin(ph + 1) * 8, -6, 5, '#2fb3a8');
  }
  // the grabbing tentacle reaches forward
  const reach = 18 + a * 46;
  curve2(c, -20, -56, -20 - reach * 0.5, -70 + Math.sin(t * 4) * 6, -24 - reach, -42, 6, '#2fb3a8');
  for (let i = 1; i < 4; i++) ell(c, -22 - reach * i / 4, -50 - Math.sin(i) * 8, 2, 2, '#c9fff6', 0);
  ell(c, 8, -78, 28, 32, skin);
  for (const [x, y, r] of [[22, -92, 5], [28, -72, 4], [14, -102, 3.5]]) ell(c, x, y, r, r, 'rgba(10,80,75,.45)', 0);
  alienEye(c, -8, -78, 9, t, { lid: '#2fb3a8', iris: ['#fffbd0', '#ffd23c', '#c27a0a'] });
  alienEye(c, 10, -80, 8, t, { lid: '#2fb3a8', iris: ['#fffbd0', '#ffd23c', '#c27a0a'], phase: 0.3 });
  c.beginPath(); c.moveTo(-10, -62); c.quadraticCurveTo(-2, -58, 6, -63); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  if (hp < 0.5) poly(c, [[26, -104], [36, -100], [30, -94]], '#f2c99a', 2);
  c.restore();
}

function drawMedic(c, t, o = {}) {
  const { step, lift } = walkPose(o, t), flash = (o.hit || 0) > 0.3, a = o.act || 0;
  shadow(c, 34);
  const skin = flash ? '#fff4fb' : shade(c, 0, -50, 34, ['#ffd6f0', '#f07ac8', '#a83a86']);
  if (a > 0.05) { c.save(); c.globalAlpha = a; c.strokeStyle = '#8affb0'; c.lineWidth = 4; c.setLineDash([8, 8]); c.lineDashOffset = -t * 30; c.beginPath(); c.ellipse(0, -10, 70 * (0.6 + a * 0.4), 18, 0, 0, TAU); c.stroke(); c.restore(); }
  alienLegs(c, step, '#a83a86', -12, 10, 11);
  c.save(); c.translate(0, lift); c.lineJoin = 'round';
  // staff with a healing orb
  stroke2(c, [[-30, -2], [-30, -96]], 4, '#e8e0f0');
  const pulse = 0.8 + Math.sin(t * 4) * 0.2 + a * 0.4;
  glow(c, -30, -104, 26 * pulse, '120,255,170', 0.7);
  ell(c, -30, -104, 9, 9, shade(c, -30, -104, 9, ['#f0fff4', '#7affa8', '#1fae5a']), 3);
  ell(c, 0, -52, 30, 38, skin);
  ell(c, -4, -46, 16, 20, flash ? '#fff' : 'rgba(255,240,250,.6)', 0);
  c.beginPath(); c.roundRect(-22, -88, 40, 9, 4); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  ell(c, -2, -84, 3, 3, '#7affa8', 1.5);
  alienEye(c, -12, -68, 7.5, t, { iris: ['#f0fff4', '#3ad17a', '#127a40'] });
  alienEye(c, 4, -69, 7, t, { iris: ['#f0fff4', '#3ad17a', '#127a40'], phase: 0.2 });
  c.beginPath(); c.moveTo(-14, -52); c.quadraticCurveTo(-6, -46, 2, -52); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  ell(c, -26, -56, 8, 6, skin, 3, 0.3);
  c.restore();
}

function drawGrub(c, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (let i = 3; i >= 0; i--) ell(c, i * 7, -8 + Math.sin(t * 6 + i) * 1.5, 8 - i, 7 - i * 0.6, shade(c, i * 7, -8, 8, ['#f0d6ff', '#b46ae8', '#6a2aa0']), 2.5);
  ell(c, -2, -10, 2.2, 2.2, INK, 0);
  c.restore();
}
function drawBrood(c, t, o = {}) {
  const { w } = walkPose(o, t), hp = ratio(o), flash = (o.hit || 0) > 0.3, a = o.act || 0, open = biting(o, t);
  shadow(c, 50);
  const skin = flash ? '#fbf0ff' : shade(c, 0, -58, 44, ['#e0b0ff', '#9a4ad6', '#4e1a80']);
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const x = -30 + i * 12, s = Math.sin(w * 6 + i * 1.3) * 4; stroke2(c, [[x, -30], [x - 6 + s, -14], [x - 4 + s, -1]], 3, '#4e1a80'); }
  // egg sac on her back
  const sac = [[22, -92, 16], [36, -76, 14], [12, -108, 11], [34, -100, 11], [42, -60, 11]];
  for (const [x, y, r] of sac) {
    ell(c, x, y, r, r * 1.1, 'rgba(240,230,190,.75)', 3);
    drawGrub(c, x - r * 0.35, y + r * 0.45, 0.45, t + x);
  }
  ell(c, 0, -52, 36, 34, skin);
  ell(c, -10, -46, 18, 18, flash ? '#fff' : 'rgba(250,230,255,.5)', 0);
  // head crest
  for (const [x, ang] of [[-24, -0.5], [-14, -0.2], [-4, 0.1]]) { c.save(); c.translate(x, -84); c.rotate(ang); poly(c, [[-4, 0], [0, -16], [4, 0]], '#ffc93c', 3); c.restore(); }
  alienEye(c, -18, -66, 9, t, { lid: '#9a4ad6' });
  chompMouth(c, -22, -44, 10, open);
  if (a > 0.1) drawGrub(c, -46 - a * 14, 0, 0.9, t);
  if (hp < 0.4) cracks(c, [[18, -100], [24, -90], [20, -84]], INK, 2);
  c.restore();
}

function drawMothership(c, t, o = {}) {
  const hp = ratio(o), flash = (o.hit || 0) > 0.3, a = o.act || 0, y = -130 + Math.sin(t * 1.5) * 6;
  c.save(); c.globalAlpha = 0.55; shadow(c, 80); c.restore();
  c.save(); c.translate(0, y); c.lineJoin = 'round';
  if (a > 0.05) { c.globalAlpha = a * 0.55; const g = c.createLinearGradient(0, 0, 0, 130); g.addColorStop(0, '#e8ff9a'); g.addColorStop(1, 'rgba(232,255,154,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-26, 14); c.lineTo(26, 14); c.lineTo(66, 130); c.lineTo(-66, 130); c.fill(); c.globalAlpha = 1; }
  // side cannons
  for (const s of [-1, 1]) { c.beginPath(); c.roundRect(s * 92 - 12, -2, 24, 16, 6); c.fillStyle = '#5c667a'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.roundRect(s * 92 - 4 + (s < 0 ? -14 : 4), 2, 14, 8, 3); c.fillStyle = '#3a4254'; c.fill(); c.stroke(); }
  // dome holding one giant eye
  ell(c, 0, -26, 54, 46, 'rgba(190,235,255,.3)', 0);
  ell(c, 0, -26, 34, 34, flash ? '#fff' : shade(c, 0, -26, 34, ['#e8d0ff', '#9a62d6', '#4e2a8a']), 4);
  alienEye(c, 0, -28, 24, t, { lid: flash ? null : '#9a62d6', iris: ['#ffffd0', '#ff4f4f', '#8a0a1a'] });
  c.beginPath(); c.ellipse(0, -26, 54, 46, 0, Math.PI, TAU); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.arc(-10, -30, 40, 3.5, 4.3); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke();
  ell(c, 0, 0, 104, 24, shade(c, -20, -10, 110, ['#ffffff', '#b9c3d2', '#4c566a']), 4.5);
  ell(c, 0, 8, 56, 10, '#3a4254', 3);
  for (let i = 0; i < 9; i++) { const on = Math.floor(t * 5 + i) % 3 === 0; ell(c, -80 + i * 20, 2, 5, 4, on ? ['#ff6bb5', '#ffd23c', '#5fe0ff'][i % 3] : '#5c667a', 2.5); }
  if (hp < 0.6) cracks(c, [[40, -10], [48, 0], [44, 10]], INK, 3);
  if (hp < 0.3) for (let i = 0; i < 4; i++) ell(c, 60 + i * 10, -10 - i * 10 - (t * 24 % 10), 6 + i * 2, 6 + i * 2, 'rgba(80,80,90,.5)', 0);
  c.restore();
}

// ==================================================================== the roster
// stats are 1 to 5 pips, for the field guide; numbers the game uses come later
const BEASTS = [
  { id: 'hen', name: 'Hen', role: 'Producer', cost: 50, draw: drawHen, stats: { Health: 2, Output: 3, Recharge: 5 }, blurb: 'A steady layer. Every so often she flaps and drops a golden egg worth energy.', ability: 'Lays a golden egg (+25) about every 15 seconds.', ready: true },
  { id: 'cow', name: 'Cow', role: 'Producer', cost: 150, draw: drawCow, stats: { Health: 4, Output: 5, Recharge: 2 }, blurb: 'Slow to get going, but her milk churns are worth four eggs at once.', ability: 'Gives a milk churn (+100) every 28 seconds. Sturdy enough to soak a few bites.', ready: true },
  { id: 'porcupine', name: 'Porcupine', role: 'Shooter', cost: 100, draw: drawPorcupine, stats: { Health: 2, Damage: 3, Rate: 3 }, blurb: 'The backbone of any farm defence. Rattles its quills down the lane at anything that moves.', ability: 'Fires a quill down its lane every 1.4 seconds.', ready: true },
  { id: 'owl', name: 'Snowy Owl', role: 'Shooter · Slows', cost: 175, draw: drawOwl, stats: { Health: 2, Damage: 2, Rate: 3 }, blurb: 'Flicks frosted feathers that chill aliens to a crawl. Can also hit things that fly.', ability: 'Feathers slow an alien by half for 3 seconds. Hits flying aliens.', ready: true },
  { id: 'llama', name: 'Llama', role: 'Lobber', cost: 125, draw: drawLlama, stats: { Health: 2, Damage: 3, Rate: 2 }, blurb: 'Spits in a high arc that sails right over shields and splashes the alien behind.', ability: 'Lobbed spit ignores shields and splashes nearby aliens.', ready: true },
  { id: 'hive', name: 'Beehive', role: 'Swarm', cost: 150, draw: drawHive, stats: { Health: 2, Damage: 2, Rate: 4 }, blurb: 'Lets out a buzzing swarm that hunts the nearest alien in any lane, flyers included.', ability: 'Bees home in on the closest alien anywhere on the field.', ready: true },
  { id: 'tortoise', name: 'Tortoise', role: 'Wall', cost: 50, draw: drawTortoise, stats: { Health: 5, Damage: 0, Recharge: 1 }, blurb: 'Tucks in and holds the line while the others work. Its shell cracks as it takes bites.', ability: 'Very high health. Buys time in a busy lane.', ready: true },
  { id: 'bear', name: 'Bear', role: 'Heavy wall', cost: 225, draw: drawBear, stats: { Health: 5, Damage: 4, Recharge: 1 }, blurb: 'A wall that hits back. Anything that tries to chew on it gets a big swipe.', ability: 'Swipes aliens in front of it. Tough enough to stop a Gobbler for a while.', ready: true },
  { id: 'skunk', name: 'Skunk', role: 'Area', cost: 125, draw: drawSkunk, stats: { Health: 2, Damage: 4, Rate: 2 }, blurb: 'Lifts its tail and fogs the tiles around it. Every alien caught in the cloud takes damage.', ability: 'Stink cloud hurts all aliens within one tile, every 3 seconds.', ready: true },
  { id: 'mole', name: 'Mole', role: 'Trap', cost: 25, draw: drawMole, stats: { Health: 1, Damage: 5, Recharge: 3 }, blurb: 'Digs a pit and waits underground. The first alien to step on it drops in and gets stuck.', ability: 'Arms after 8 seconds. Stuns and hurts the first alien over it, once.', ready: true },
  { id: 'rooster', name: 'Rooster', role: 'Support', cost: 100, draw: drawRooster, stats: { Health: 2, Boost: 4, Recharge: 2 }, blurb: 'His crow gets everyone up and working. Animals around him act faster.', ability: 'Crows every 12 seconds: animals in the 8 tiles around him act 50% faster for 5 seconds.', ready: true },
  { id: 'goat', name: 'Goat', role: 'Knockback', cost: 75, draw: drawGoat, stats: { Health: 3, Damage: 2, Rate: 2 }, blurb: 'Lowers its horns and butts the nearest alien a whole tile backwards.', ability: 'Head-butt pushes an alien back one tile. Recharges in 6 seconds.', ready: true },
  { id: 'glowbug', name: 'Glowbug', role: 'Utility', cost: 25, draw: drawGlowbug, stats: { Health: 1, Light: 5, Recharge: 4 }, blurb: 'A friendly lantern. Its glow shows Cloakers hiding in its lane and the lanes next to it.', ability: 'Reveals cloaked aliens in 3 lanes. Lights up night levels.', ready: true },
];
const ALIENS = [
  { id: 'blorp', name: 'Blorp', role: 'Basic', draw: drawAlien, stats: { Health: 2, Speed: 2, Bite: 2 }, blurb: 'The shaggy grunt of the invasion. Follows its antenna toward the smell of the barn.', ability: 'Walks, chomps, repeats. Loses a horn when hurt.', ready: true },
  { id: 'domehead', name: 'Domehead', role: 'Armoured', draw: drawDomehead, stats: { Health: 3, Speed: 2, Bite: 2 }, blurb: 'Wears a space helmet that soaks up quills until it cracks and shatters.', ability: 'Glass dome takes extra hits before the Domehead itself is hurt.', ready: true },
  { id: 'zipper', name: 'Zipper', role: 'Fast', draw: drawZipper, stats: { Health: 1, Speed: 5, Bite: 1 }, blurb: 'Rides a jet board and zooms down the lane. Slows to a walk once the board breaks.', ability: 'Moves three times as fast until its board is hit enough.', ready: true },
  { id: 'splitter', name: 'Splitter', role: 'Splits', draw: drawSplitter, stats: { Health: 2, Speed: 2, Bite: 2 }, blurb: 'A wobbly jelly with two cores. Pop it and you get two smaller jellies.', ability: 'When defeated, splits into two half-size Splitters.', ready: true },
  { id: 'shield', name: 'Shieldbearer', role: 'Shielded', draw: drawShieldbearer, stats: { Health: 3, Speed: 2, Bite: 2 }, blurb: 'Holds a hex shield that blocks straight shots. Hit it from above or wear the shield down.', ability: 'Shield blocks quills and feathers. Lobbers and bees go around it.', ready: true },
  { id: 'hopper', name: 'Hopper', role: 'Jumper', draw: drawHopper, stats: { Health: 2, Speed: 3, Bite: 2 }, blurb: 'Bounces on spring legs and vaults over the first animal in its way.', ability: 'Jumps over the first animal it meets, then walks.', ready: true },
  { id: 'blinker', name: 'Blinker', role: 'Teleports', draw: drawBlinker, stats: { Health: 2, Speed: 3, Bite: 2 }, blurb: 'Three-eyed and crackling with static. Blinks forward two tiles every few seconds.', ability: 'Teleports two tiles ahead every 6 seconds.', ready: true },
  { id: 'cloaker', name: 'Cloaker', role: 'Hidden', draw: drawCloaker, stats: { Health: 2, Speed: 2, Bite: 3 }, blurb: 'Nearly invisible. Shooters cannot see it until a Glowbug lights it up.', ability: 'Cannot be targeted until revealed. Only its eyes give it away.', ready: true },
  { id: 'gobbler', name: 'Gobbler', role: 'Tank', draw: drawGobbler, stats: { Health: 5, Speed: 1, Bite: 5 }, blurb: 'A rock-plated mountain with a mouth. Swallows an animal in one gulp.', ability: 'Huge health. Eats any animal instantly, except a Bear.', ready: true },
  { id: 'saucer', name: 'Saucer', role: 'Flying', draw: drawSaucer, stats: { Health: 2, Speed: 3, Bite: 0 }, blurb: 'Flies over the field. Ground shots miss it, so bring owls and bees.', ability: 'Flies over animals. Only owls and bees can hit it.', ready: true },
  { id: 'grabbler', name: 'Grabbler', role: 'Snatcher', draw: drawGrabbler, stats: { Health: 3, Speed: 2, Bite: 1 }, blurb: 'Floats in on its tentacles and reaches out to drag an animal off its tile.', ability: 'Grabs the first animal within two tiles and pulls it away.', ready: true },
  { id: 'medic', name: 'Medic', role: 'Healer', draw: drawMedic, stats: { Health: 2, Speed: 2, Bite: 1 }, blurb: 'Hangs back with a glowing orb, patching up the aliens around it.', ability: 'Heals aliens within one tile, a little every second.', ready: true },
  { id: 'brood', name: 'Broodmother', role: 'Spawner', draw: drawBrood, stats: { Health: 4, Speed: 1, Bite: 3 }, blurb: 'Carries a sac of grubs on her back and drops them as she crawls.', ability: 'Leaves a small grub behind every 8 seconds.', ready: true },
  { id: 'mothership', name: 'Mothership', role: 'Boss', draw: drawMothership, stats: { Health: 5, Speed: 1, Bite: 5 }, blurb: 'The eye behind the invasion. Beams down reinforcements and blasts lanes with its cannons.', ability: 'Final boss. Drops aliens with its beam and fires down lanes.', boss: true, ready: true },
];

return { INK, TAU, ell, shadow, blob, shade, bigEye, alienEye, glow, drawBee, drawGrub,
  drawHen, drawPorcupine, drawAlien, BEASTS, ALIENS };
})();
