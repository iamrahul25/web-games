// Draws a Game at its native pixel size. Holds only cosmetic state (particles, popups).
import { W, H, POWERS } from './data.js';
import { C, PAD, BW, BH, INK, CREAM, canvas, disc, stamp, text, brick, floor, frame, foodSprite } from './art.js';
import { DIRS } from './game.js';

const mid = (p) => ({ x: p.x * C + C / 2, y: p.y * C + C / 2 });
const lerp = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

// Turns snake cells into polylines (more than one when it wraps or uses a portal).
function trace(s, tail, t) {
  const subs = []; let cur;
  const inn = (v) => mid({ x: v.ix, y: v.iy }), out = (v) => mid({ x: v.ox, y: v.oy });
  const h = s[0], n = s[1] || tail || h;
  if (h.via) {
    if (h.via.wrap) subs.push([lerp(inn(h.via), mid(h), t), inn(h.via)]);
    cur = [lerp(mid(n), out(h.via), t)];
  } else cur = [lerp(mid(n), mid(h), t)];
  for (let i = 1; i < s.length; i++) {
    const v = s[i].via, last = i === s.length - 1;
    cur.push(mid(s[i]));
    if (last && !tail) break;
    if (v) { if (v.wrap) cur.push(inn(v)); subs.push(cur); cur = last ? [out(v), lerp(mid(tail), out(v), t)] : [out(v)]; }
    else if (last) cur.push(lerp(mid(tail), mid(s[i]), t));
  }
  subs.push(cur);
  const segs = []; let d = 0;
  for (const sub of subs) for (let i = 0, run = null; i + 1 < sub.length; i++) {
    const a = sub[i], b = sub[i + 1], len = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    if (len < 0.01) continue;
    const dir = Math.abs(a.y - b.y) < 0.01 ? (b.x > a.x ? 1 : 2) : (b.y > a.y ? 3 : 4);
    if (run?.dir === dir) { run.b = b; run.d1 = d += len; continue; } // one long piece per straight run
    segs.push(run = { a, b, dir, d0: d, d1: d + len }); d += len;
  }
  // Mark real corners, so stripes and bands only fill those.
  segs.forEach((g, i) => { const n = segs[i + 1]; g.hor = Math.abs(g.a.y - g.b.y) < 0.01; if (n && Math.abs(g.b.x - n.a.x) + Math.abs(g.b.y - n.a.y) < 0.01 && Math.abs(n.a.y - n.b.y) < 0.01 !== g.hor) { g.turnEnd = true; n.turnStart = true; } });
  return { segs, total: d, heads: h.via?.wrap && subs.length > 1 ? [subs[0][0], subs[1][0]] : [subs[0][0]] };
}
const at = (g, a, k) => lerp(a.a, a.b, (k - a.d0) / (a.d1 - a.d0));

// Fills the path between two distances. Square ends join corners cleanly.
function tube(ctx, tr, from, to, r, off, color, round) {
  ctx.fillStyle = color;
  for (const s of tr.segs) {
    const f = Math.max(from, s.d0), e = Math.min(to, s.d1);
    if (e < f) continue;
    const p = at(0, s, f), q = at(0, s, e);
    const x0 = Math.round(Math.min(p.x, q.x) + off), x1 = Math.round(Math.max(p.x, q.x) + off), y0 = Math.round(Math.min(p.y, q.y) + off), y1 = Math.round(Math.max(p.y, q.y) + off);
    const hor = Math.abs(s.a.y - s.b.y) < 0.01;
    if (round) {
      if (hor) ctx.fillRect(x0, y0 - r, x1 - x0, r * 2); else ctx.fillRect(x0 - r, y0, r * 2, y1 - y0);
      disc(ctx, p.x + off, p.y + off, r, color); disc(ctx, q.x + off, q.y + off, r, color);
      ctx.fillStyle = color;
    } else {
      // Extend into the corner only where the path really continues.
      const a = s.turnStart && f === s.d0 && f > from ? r : 0, b = s.turnEnd && e === s.d1 && e < to ? r : 0;
      const back = (hor ? q.x < p.x : q.y < p.y), lo = back ? b : a, hi = back ? a : b;
      if (hor) ctx.fillRect(x0 - lo, y0 - r, x1 - x0 + lo + hi, r * 2); else ctx.fillRect(x0 - r, y0 - lo, r * 2, y1 - y0 + lo + hi);
    }
  }
}
function posAt(tr, d) {
  for (const s of tr.segs) if (d <= s.d1) return { ...at(0, s, d), hor: Math.abs(s.a.y - s.b.y) < 0.01 };
  return null;
}

let sil;
const WHITE = { base: '#ffffff', shade: '#ffffff', eye: 'dark', acc: null };

export function drawSnake(ctx, skin, s, tail, t, o = {}) {
  if (!s.length) return;
  const tr = trace(s, tail, t), total = tr.total, taper = Math.min(total * 0.6, C * 1.7), body = total - taper;
  sil ||= canvas(BW, BH);
  const g = sil.getContext('2d');
  g.clearRect(0, 0, BW, BH);
  const taperR = (d, r) => Math.max(2, r * (0.22 + 0.78 * (1 - (d - body) / taper)));
  const layer = (c, r, off, color, extra) => {
    tube(c, tr, 0, body, r, off, color, true);
    for (let d = body; d <= total; d += 2) { const p = posAt(tr, d); if (p) disc(c, p.x + off, p.y + off, Math.round(taperR(d, r - extra) + extra), color); }
    s.forEach((cell, i) => { if (cell.fat && i > 0 && i < s.length - 2) { const m = mid(cell); disc(c, m.x + off, m.y + off, r + 2, color); } });
  };
  // Outline first; the same shape doubles as the drop shadow.
  layer(g, 14, 0, INK, 2);
  const [fx, fy] = DIRS[o.dir || 'up'];
  for (const h of tr.heads) { disc(g, h.x, h.y, 16, INK); disc(g, h.x + fx * 8, h.y + fy * 8, 12, INK); }
  ctx.save();
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  const base = ctx.globalAlpha;
  ctx.globalAlpha = base * 0.32; ctx.drawImage(sil, 3, 4);
  ctx.globalAlpha = base; ctx.drawImage(sil, 0, 0);
  if (o.flash) skin = WHITE;
  layer(ctx, 12, 0, skin.shade, 0);
  layer(ctx, 11, -1, skin.base, 0);
  if (skin.rim) tube(ctx, tr, 0, body, 2, 9, skin.rim);
  if (skin.bands) {
    const b = skin.bands, w = b.w || 11, end = body + taper * 0.35;
    let k = 0;
    for (let d = 12; d < end; d += b.every) tube(ctx, tr, d, Math.min(end, d + b.len), w, 0, b.c[k++ % b.c.length]);
  }
  for (const st of skin.stripes || []) tube(ctx, tr, 6, body + taper * 0.15, st.w, st.o, st.c);
  if (skin.tip) for (let d = body + taper * 0.45; d <= total; d += 2) { const p = posAt(tr, d); if (p) disc(ctx, p.x, p.y, Math.round(taperR(d, 11)), skin.tip); }
  if (skin.dots) {
    const q = skin.dots; let k = 0;
    for (let d = 22; d < body + taper * 0.2; d += q.every) {
      const p = posAt(tr, d); if (!p) break;
      const c = q.c[k++ % q.c.length];
      if (q.shape === 'spike') { ctx.fillStyle = c; const x = Math.round(p.x), y = Math.round(p.y); for (let i = 0; i < 4; i++) p.hor ? ctx.fillRect(x - 4 + i, y - 1 - i * 2, 8 - i * 2, 2) : ctx.fillRect(x - 1 - i * 2, y - 4 + i, 2, 8 - i * 2); }
      else if (q.shape === 'leaf') { ctx.fillStyle = c; const x = Math.round(p.x), y = Math.round(p.y); for (const m of [-1, 1]) { p.hor ? ctx.fillRect(x - 3, y + m * 6 - 2, 7, 4) : ctx.fillRect(x + m * 6 - 2, y - 3, 4, 7); p.hor ? ctx.fillRect(x + 1, y + m * 3 - 1, 4, 3) : ctx.fillRect(x + m * 3 - 1, y + 1, 3, 4); } }
      else if (q.shape === 'star') { ctx.fillStyle = c; const x = Math.round(p.x), y = Math.round(p.y); ctx.fillRect(x - 5, y - 1, 10, 2); ctx.fillRect(x - 1, y - 5, 2, 10); ctx.fillRect(x - 3, y - 3, 6, 6); }
      else disc(ctx, p.x + q.o, p.y + q.o, q.r, c);
    }
  }
  for (const h of tr.heads) head(ctx, skin, h, o);
  ctx.restore();
}

function head(ctx, k, h, o) {
  const x = Math.round(h.x), y = Math.round(h.y), dir = o.dir || 'up', [dx, dy] = DIRS[dir], sx = -dy, sy = dx;
  const R = (c, a, b, w, hh) => { ctx.fillStyle = c; ctx.fillRect(x + a, y + b, w, hh); };
  // Boxes given in head space: f forward, s sideways.
  const B = (c, f, s, lf, ls) => { const cx = x + dx * f + sx * s, cy = y + dy * f + sy * s, w = dx ? lf : ls, hh = dx ? ls : lf; ctx.fillStyle = c; ctx.fillRect(Math.round(cx - w / 2), Math.round(cy - hh / 2), w, hh); };
  if (o.tongue) { B('#ee4b45', 23, 0, 8, 2); B('#ee4b45', 28, -3, 4, 2); B('#ee4b45', 28, 3, 4, 2); }
  if (k.acc === 'gills') for (const q of [-1, 1]) for (const [f, l] of [[-12, 8], [-5, 11], [2, 8]]) { B(INK, f, q * (13 + l / 2), 6, l + 4); B('#e0426f', f, q * (12 + l / 2), 3, l); B('#ff9db5', f, q * (12 + l), 3, 3); }
  if (k.acc === 'ears') for (const q of [-1, 1]) { B(INK, -9, q * 13, 14, 12); B(INK, -14, q * 16, 8, 10); B(k.base, -9, q * 12, 10, 9); B(k.base, -14, q * 16, 5, 6); B('#fff1dc', -8, q * 12, 5, 4); }
  if (k.acc === 'headband') { for (const q of [-1, 1]) { B(INK, -20, q * 6 + 4, 16, 7); B('#2fc4b0', -20, q * 6 + 4, 13, 3); } }
  if (k.acc === 'horns') for (const q of [-1, 1]) { B(INK, -12, q * 9, 14, 7); B('#ffd98a', -11, q * 9, 10, 3); B('#fff3cf', -16, q * 9, 3, 3); }
  if (k.acc === 'antennae') for (const q of [-1, 1]) { B(INK, 17, q * 7, 10, 2); disc(ctx, x + dx * 22 + sx * q * 8, y + dy * 22 + sy * q * 8, 3, INK); }
  // Snout first, then the skull over it.
  disc(ctx, x + dx * 8, y + dy * 8, 10, k.heads || k.shade); disc(ctx, x + dx * 8 - 1, y + dy * 8 - 1, 9, k.headc || k.base);
  disc(ctx, x, y, 14, k.heads || k.shade);
  disc(ctx, x - 1, y - 1, 13, k.headc || k.base);
  disc(ctx, x + dx * 6 - 1, y + dy * 6 - 1, 9, k.headc || k.base);
  if (!k.nose) for (const q of [-1, 1]) B(INK, 15, q * 3, 2, 2);
  if (k.stripes?.[0] && k.eye !== 'hollow') disc(ctx, x - 5, y - 6, 3, k.stripes[0].c);
  if (k.nose) { disc(ctx, x + dx * 16, y + dy * 16, 4, k.nose); }
  // Eyes follow the nearest food.
  let lx = dx, ly = dy;
  if (o.look) { const a = o.look.x - x, b = o.look.y - y, m = Math.hypot(a, b) || 1; lx = a / m; ly = b / m; }
  for (const q of [-1, 1]) {
    const ex = x + dx * 1 + sx * q * 8, ey = y + dy * 1 + sy * q * 8;
    if (o.dead) { ctx.fillStyle = INK; for (let i = -3; i <= 3; i++) { ctx.fillRect(ex + i, ey + i, 2, 2); ctx.fillRect(ex + i, ey - i, 2, 2); } continue; }
    if (o.blink) { ctx.fillStyle = INK; ctx.fillRect(ex - 5, ey, 10, 2); continue; }
    if (k.eye === 'hollow') { disc(ctx, ex, ey, 5, INK); disc(ctx, ex + lx * 2, ey + ly * 2, 2, '#ff5a4f'); continue; }
    if (k.eye === 'led') { ctx.fillStyle = INK; ctx.fillRect(ex - 5, ey - 5, 10, 10); ctx.fillStyle = '#4ff0d2'; ctx.fillRect(Math.round(ex - 3 + lx), Math.round(ey - 3 + ly), 6, 6); continue; }
    if (k.eye === 'dark') { disc(ctx, ex, ey, 6, INK); disc(ctx, ex + lx * 2 - 1, ey + ly * 2 - 1, 2, '#ffffff'); continue; }
    disc(ctx, ex, ey, 6, INK); disc(ctx, ex, ey, 5, '#fbf1d6'); disc(ctx, ex + lx * 2, ey + ly * 2, 3, INK); ctx.fillStyle = '#fff'; ctx.fillRect(Math.round(ex + lx * 2) - 2, Math.round(ey + ly * 2) - 2, 2, 2);
  }
  // Hats always sit upright, whichever way the snake faces.
  if (k.acc === 'sprout') { R(INK, -2, -24, 5, 12); R(INK, -13, -29, 13, 9); R(INK, 1, -31, 13, 9); R('#4d8a2a', 0, -22, 2, 9); R('#5fb03a', -11, -27, 10, 5); R('#5fb03a', 3, -29, 9, 5); R('#c7ea78', -9, -26, 5, 2); R('#c7ea78', 5, -28, 5, 2); }
  if (k.acc === 'headband') { B(INK, -7, 0, 9, 30); B('#2fc4b0', -7, 0, 6, 28); B('#d5dce6', -7, 0, 6, 9); }
  if (k.acc === 'wizard') { R(INK, -18, -17, 36, 8); R(INK, -11, -25, 22, 10); R(INK, -7, -32, 15, 9); R(INK, -2, -38, 13, 9); R('#7a3bb8', -16, -15, 32, 4); R('#7a3bb8', -9, -23, 18, 8); R('#7a3bb8', -5, -30, 11, 8); R('#7a3bb8', 0, -36, 9, 6); R('#f6c12f', -9, -18, 18, 3); R('#a86be0', -8, -23, 4, 5); R('#ffe88a', 1, -28, 3, 3); }
  if (k.acc === 'horn') { R(INK, -5, -20, 11, 9); R(INK, -3, -27, 7, 9); R(INK, -1, -33, 4, 8); R('#ffd84a', -3, -18, 7, 5); R('#fff0ad', -1, -25, 3, 7); R('#ffd84a', 0, -31, 1, 7); }
  if (k.acc === 'crown') { const a = '#ffd84a', b = '#e53d56'; R(INK, -13, -21, 26, 11); for (const q of [-13, -4, 5]) R(INK, q, -27 - (q === -4 ? 4 : 0), 8, 10); R(a, -11, -19, 22, 7); for (const q of [-11, -2, 7]) { R(a, q, -25 - (q === -2 ? 4 : 0), 4, 10); R(b, q, -16, 4, 3); } }
  if (k.acc === 'leaf') { R(INK, -2, -24, 14, 12); R('#57b55c', 1, -22, 9, 6); R('#a5e0a0', 3, -20, 4, 2); R('#6b4326', -1, -17, 3, 6); }
  if (k.acc === 'aerial') { R(INK, -2, -27, 4, 14); R('#ff5a4f', -3, -30, 6, 6); }
}

// --- the board ------------------------------------------------------------
export class View {
  constructor() { this.cv = canvas(BW + PAD * 2, BH + PAD * 2); this.ctx = this.cv.getContext('2d'); this.reset(); this.amb = []; this.calm = false; }
  reset() { this.parts = []; this.pops = []; this.shake = 0; this.time = 0; this.deadT = 0; this.glow = 0; }

  puff(x, y, color, n = 10, sp = 90) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = sp * (0.4 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0.35 + Math.random() * 0.35, c: color, s: Math.random() < 0.5 ? 2 : 4 }); }
  }
  pop(str, x, y, color = CREAM, scale = 2) { this.pops.push({ str, x: Math.max(40, Math.min(BW - 40, x)), y, t: 0, color, scale }); }

  // Reacts to game events; sound and HUD live elsewhere.
  on(e, d, skin) {
    const p = d && d.x != null ? mid(d) : null;
    if (e === 'eat') { this.puff(p.x, p.y, d.kind === 'gold' ? '#f6c12f' : CREAM, d.kind === 'gold' ? 22 : 9); this.pop('+' + d.pts, p.x, p.y - 20, d.kind === 'gold' ? '#f6c12f' : CREAM); if (d.combo > 1) this.pop('X' + d.combo, p.x, p.y + 6, '#f58b26'); this.glow = 0.6; }
    if (e === 'coin') { this.puff(p.x, p.y, '#f6c12f', 10); this.pop('+' + d.n, p.x, p.y - 20, '#f6c12f'); }
    if (e === 'power') { this.puff(p.x, p.y, '#4ff0d2', 16); this.pop(POWERS[d.kind].name, p.x, p.y - 22, '#4ff0d2'); }
    if (e === 'brick') { this.parts.push({ ...p, puff: 1, t: 0.3, vx: 0, vy: 0 }); if (!d.quiet) this.shake = Math.max(this.shake, 3); }
    if (e === 'level') this.pop('LEVEL ' + d.level, BW / 2, BH / 2 - 60, '#8fc241', 5);
    if (e === 'squeeze') { this.shake = 7; this.pop('CLOSING IN', BW / 2, BH / 2, '#e2473c', 4); }
    if (e === 'shield') { this.puff(p.x, p.y, '#4ff0d2', 24, 150); this.pop('SAVED!', p.x, p.y - 24, '#4ff0d2', 3); this.shake = 6; }
    if (e === 'cut') for (const c of d.cells) { const m = mid(c); this.puff(m.x, m.y, skin.base, 4); }
    if (e === 'steal') { this.puff(p.x, p.y, '#e2473c', 8); this.pop('STOLEN', p.x, p.y - 20, '#ff7a6e'); }
    if (e === 'rivalDown') { for (const c of d.cells) { const m = mid(c); this.puff(m.x, m.y, '#e2473c', 4); } if (d.cells[0]) { const m = mid(d.cells[0]); this.pop('+' + d.pts, m.x, m.y - 20, '#f6c12f', 3); } this.shake = 5; }
    if (e === 'portal') this.puff(p.x, p.y, '#c9a4f5', 12);
    if (e === 'die') { this.shake = 10; this.deadT = 0; this.puff(p.x, p.y, '#ffffff', 16, 140); }
  }

  ambient(ctx, theme, dt) {
    const kind = theme.part, max = { snow: 34, ember: 16, glint: 20, petal: 14, dust: 18, bubble: 18, pixel: 14, firefly: 16, none: 0 }[kind];
    if (this.kind !== kind) { this.amb = []; this.kind = kind; }
    while (this.amb.length < max) this.amb.push({ x: Math.random() * BW, y: Math.random() * BH, k: Math.random(), t: Math.random() * 6 });
    for (const p of this.amb) {
      p.t += dt; const m = this.calm ? 0 : dt;
      let c, s = 2;
      if (kind === 'snow') { p.y += (26 + p.k * 40) * m; p.x += Math.sin(p.t + p.k * 9) * 12 * m; c = '#ffffff'; if (p.k > 0.55) { ctx.fillStyle = c; const x = Math.round(p.x), y = Math.round(p.y); ctx.fillRect(x - 3, y, 8, 2); ctx.fillRect(x, y - 3, 2, 8); } }
      else if (kind === 'ember') { p.y -= (18 + p.k * 34) * m; p.x += Math.sin(p.t * 2 + p.k * 9) * 14 * m; c = p.k > 0.5 ? '#ffb347' : '#f07a28'; s = 3; if (Math.sin(p.t * 5 + p.k * 20) < -0.5) continue; }
      else if (kind === 'glint') { const v = Math.sin(p.t * 1.6 + p.k * 6); if (v < 0.2) { if (v < -0.96) { p.x = Math.random() * BW; p.y = Math.random() * BH; } continue; } ctx.fillStyle = '#7fb0d2'; const x = Math.round(p.x), y = Math.round(p.y), l = v > 0.7 ? 4 : 2; ctx.fillRect(x - l, y, l * 2 + 2, 2); ctx.fillRect(x, y - l, 2, l * 2 + 2); c = '#ffffff'; }
      else if (kind === 'firefly') { p.x += Math.cos(p.t * 0.7 + p.k * 20) * 22 * m; p.y += Math.sin(p.t * 0.9 + p.k * 30) * 18 * m; const v = Math.sin(p.t * 2 + p.k * 20); if (v < -0.3) continue; const x = Math.round(p.x), y = Math.round(p.y); ctx.fillStyle = 'rgba(255,226,120,.22)'; ctx.fillRect(x - 4, y - 2, 10, 6); ctx.fillRect(x - 2, y - 4, 6, 10); c = v > 0.5 ? '#fff6c0' : '#ffd860'; }
      else if (kind === 'petal') { p.y += (14 + p.k * 16) * m; p.x += Math.sin(p.t + p.k * 9) * 20 * m; c = p.k > 0.5 ? '#ffd6e6' : '#ffffff'; s = 4; }
      else if (kind === 'dust') { p.x += (30 + p.k * 60) * m; c = '#f9e3b0'; s = p.k > 0.6 ? 4 : 2; }
      else if (kind === 'bubble') { p.y -= (16 + p.k * 30) * m; const x = Math.round(p.x + Math.sin(p.t * 2) * 4), y = Math.round(p.y); ctx.fillStyle = '#8fe3e8'; ctx.fillRect(x + 1, y, 3, 1); ctx.fillRect(x + 1, y + 4, 3, 1); ctx.fillRect(x, y + 1, 1, 3); ctx.fillRect(x + 4, y + 1, 1, 3); c = null; }
      else { p.y -= (10 + p.k * 20) * m; c = ['#ff4fa3', '#4ff0d2', '#9a62e0'][Math.floor(p.k * 3)]; }
      if (c) { ctx.fillStyle = c; ctx.fillRect(Math.round(p.x), Math.round(p.y), s, s); }
      if (p.y > BH + 6) p.y = -6; if (p.y < -8) p.y = BH + 4; if (p.x > BW + 6) p.x = -6; if (p.x < -8) p.x = BW + 4;
    }
  }

  draw(G, theme, skin, dt, o = {}) {
    const ctx = this.ctx, B = G.board, T = this.time += dt;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.save();
    const sh = this.calm ? 0 : this.shake; this.shake = Math.max(0, this.shake - dt * 24);
    ctx.fillStyle = INK; ctx.fillRect(0, 0, this.cv.width, this.cv.height);
    ctx.translate(PAD + Math.round((Math.random() - 0.5) * sh), PAD + Math.round((Math.random() - 0.5) * sh));
    ctx.beginPath(); ctx.rect(0, 0, BW, BH); ctx.clip();
    ctx.drawImage(floor(theme), 0, 0);

    for (const k of G.ice) { const x = k % W, y = Math.floor(k / W); this.iceTile(ctx, G, x, y); }
    for (const p of G.portals.values()) this.portal(ctx, p, T);
    for (const s of G.saws) { const y = s.y * C + C / 2; ctx.fillStyle = 'rgba(12,6,16,.5)'; ctx.fillRect(s.x0 * C + 12, y - 2, (s.x1 - s.x0) * C + 10, 4); for (let x = s.x0; x <= s.x1; x++) ctx.fillRect(x * C + 14, y - 4, 6, 8); }
    if (G.squeeze && G.squeeze.t < 4 && G.squeeze.ring < 3 && !G.dead) {
      ctx.fillStyle = `rgba(226,71,60,${Math.sin(T * (G.squeeze.t < 1.5 ? 22 : 11)) > 0 ? 0.5 : 0.2})`;
      for (const [x, y] of G.ringCells(G.squeeze.ring)) ctx.fillRect(x * C + 2, y * C + 2, C - 4, C - 4);
    }
    for (const it of G.items) this.bracket(ctx, it, theme, T);
    for (const w of G.walls.values()) { ctx.fillStyle = 'rgba(8,4,12,.36)'; ctx.fillRect(w.x * C + 3, w.y * C + 4, C, C); }
    for (const w of G.walls.values()) brick(ctx, w.x * C, w.y * C, theme);
    for (const f of G.falling) { ctx.fillStyle = 'rgba(8,4,12,.42)'; ctx.fillRect(f.x * C, f.y * C, C, C); }
    for (const it of G.items) this.item(ctx, G, it, theme, T);
    this.gates(ctx, G, T);

    const h = mid(G.head), foods = G.items.filter((i) => i.kind === 'food' || i.kind === 'gold');
    let look = null, bd = 1e9;
    for (const f of foods) { const m = mid({ x: f.px, y: f.py }), d = Math.hypot(m.x - h.x, m.y - h.y); if (d < bd) { bd = d; look = m; } }
    if (G.rival?.s.length) drawSnake(ctx, RIVAL, G.rival.s, G.rival.prevTail, Math.min(1, G.rival.acc), { dir: G.rival.dir, look: h });
    let s = G.s, tail = G.prevTail, opt = { dir: G.dir, look, tongue: bd < 90 || T % 3.4 < 0.25, blink: T % 4.1 < 0.12 };
    if (G.invuln > 0 && !G.dead) opt.alpha = Math.sin(T * 30) > 0 ? 1 : 0.45;
    if (G.dead) {
      const dt2 = this.deadT += dt, keep = Math.ceil(G.s.length * (1 - Math.max(0, dt2 - 0.35) / 0.6));
      while (this.gone < G.s.length - Math.max(0, keep)) { const c = mid(G.s[G.s.length - 1 - this.gone++]); this.puff(c.x, c.y, skin.base === '#ffffff' ? '#f7c02d' : skin.base, 5); }
      s = G.s.slice(0, Math.max(0, keep)); if (keep < G.s.length) tail = null;
      opt = { ...opt, dead: true, tongue: false, blink: false, flash: dt2 < 0.3 && Math.floor(dt2 * 20) % 2 === 0 };
    } else this.gone = 0;
    if (s.length > 1) drawSnake(ctx, skin, s, tail, G.t, opt);
    if (G.shield && !G.dead) { const p = trace(G.s, G.prevTail, G.t).heads[0]; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + T * 2; ctx.fillStyle = i % 2 ? '#4ff0d2' : '#d6fff6'; ctx.fillRect(Math.round(p.x + Math.cos(a) * 21) - 2, Math.round(p.y + Math.sin(a) * 21) - 2, 4, 4); } }
    for (const w of G.saws) this.saw(ctx, w, T);
    for (const f of G.falling) if (f.t > 0) brick(ctx, f.x * C, Math.round(f.y * C - (f.t / f.t0) ** 2 * 150), theme);

    this.ambient(ctx, theme, dt);
    for (const p of this.parts) {
      p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 3; p.vy *= 1 - dt * 3;
      if (p.puff) { disc(ctx, p.x + 1, p.y + 1, Math.max(2, Math.round(p.t * 50)), '#c9b894'); disc(ctx, p.x, p.y, Math.max(2, Math.round(p.t * 46)), '#f3e6c8'); } else { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
    }
    this.parts = this.parts.filter((p) => p.t > 0);
    if (B.dark && !o.lit) this.darkness(ctx, G, dt);
    for (const p of this.pops) { p.t += dt; const big = p.scale > 3; text(ctx, p.str, p.x, Math.max(14, p.y - Math.min(1, p.t * 1.6) * 30), p.color, big && p.t < 0.08 ? p.scale + 1 : p.scale); }
    this.pops = this.pops.filter((p) => p.t < (p.scale > 3 ? 1.1 : 0.75));
    ctx.restore();
    ctx.drawImage(frame(theme), 0, 0);
  }

  bracket(ctx, it, theme, T) {
    const x = Math.round(it.px * C), y = Math.round(it.py * C), c = it.kind === 'gold' || it.kind === 'coin' ? '#f6c12f' : POWERS[it.kind] ? '#4ff0d2' : theme.light ? INK : CREAM;
    const o = POWERS[it.kind] && Math.sin(T * 6) > 0 ? 1 : 0;
    ctx.fillStyle = c;
    for (const [a, b, u, v] of [[0, 0, 1, 1], [C, 0, -1, 1], [0, C, 1, -1], [C, C, -1, -1]]) {
      const X = x + a - u * o, Y = y + b - v * o;
      ctx.fillRect(u > 0 ? X : X - 6, v > 0 ? Y : Y - 2, 6, 2); ctx.fillRect(u > 0 ? X : X - 2, v > 0 ? Y : Y - 6, 2, 6);
    }
  }
  item(ctx, G, it, theme, T) {
    if (it.ttl && it.life < 2.5 && Math.sin(T * 20) > 0.3) return;
    const age = G.time - it.born, p = mid({ x: it.px, y: it.py });
    if (age < 0.12) { disc(ctx, p.x, p.y, 10, '#f3e6c8'); return; }
    const bob = age < 0.4 ? -Math.sin((age - 0.12) / 0.28 * 3.14) * 9 : Math.round(Math.sin(T * 3 + it.v));
    stamp(ctx, it.kind === 'food' ? foodSprite(theme) : it.kind, p.x, p.y + bob);
    if (it.kind === 'gold') for (let i = 0; i < 3; i++) { const a = T * 3 + i * 2.1; ctx.fillStyle = '#fff0ad'; ctx.fillRect(Math.round(p.x + Math.cos(a) * 17), Math.round(p.y + Math.sin(a) * 17), 2, 2); }
    if (it.ttl) { ctx.fillStyle = INK; ctx.fillRect(p.x - 13, p.y + 15, 26, 4); ctx.fillStyle = it.kind === 'coin' || it.kind === 'gold' ? '#f6c12f' : '#4ff0d2'; ctx.fillRect(p.x - 12, p.y + 16, Math.round(24 * it.life / it.ttl), 2); }
  }
  iceTile(ctx, G, x, y) {
    const X = x * C, Y = y * C, has = (a, b) => G.ice.has(b * W + a);
    ctx.fillStyle = '#a9def5'; ctx.fillRect(X, Y, C, C);
    ctx.fillStyle = '#c9eefc'; ctx.fillRect(X, Y, C, 17);
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) ctx.fillRect(X + 6 + i, Y + 16 - i, 2, 1); for (let i = 0; i < 14; i++) ctx.fillRect(X + 13 + i, Y + 24 - i, 3, 1);
    ctx.fillStyle = '#2f6d96';
    if (!has(x, y - 1)) ctx.fillRect(X, Y, C, 2); if (!has(x, y + 1)) ctx.fillRect(X, Y + C - 2, C, 2);
    if (!has(x - 1, y)) ctx.fillRect(X, Y, 2, C); if (!has(x + 1, y)) ctx.fillRect(X + C - 2, Y, 2, C);
  }
  portal(ctx, p, T) {
    const m = mid(p), c = p.i ? ['#f58b26', '#ffd15c', '#7a2f10'] : ['#9a62e0', '#d9bcff', '#3a1a66'];
    disc(ctx, m.x, m.y, 17, INK); disc(ctx, m.x, m.y, 15, c[0]); disc(ctx, m.x, m.y, 11, c[2]); disc(ctx, m.x, m.y, 5 + Math.round(Math.sin(T * 5) * 2), c[0]);
    for (let i = 0; i < 4; i++) { const a = T * 3 + i * 1.57; ctx.fillStyle = c[1]; ctx.fillRect(Math.round(m.x + Math.cos(a) * 11) - 2, Math.round(m.y + Math.sin(a) * 11) - 2, 4, 4); }
  }
  gates(ctx, G, T) {
    for (const s of new Set(G.gates.values())) {
      const y = s.y * C + C / 2, x0 = s.x0 * C, w = (s.x1 - s.x0 + 1) * C, on = G.gateOn(s), warn = G.gateWarn(s);
      if (on) {
        ctx.fillStyle = 'rgba(255,60,70,.28)'; ctx.fillRect(x0, y - 9, w, 18);
        ctx.fillStyle = '#ff3b4a'; ctx.fillRect(x0, y - 4, w, 8);
        ctx.fillStyle = '#ffe1dc'; ctx.fillRect(x0, y - 1 + (Math.sin(T * 40) > 0 ? 1 : 0), w, 2);
      } else {
        ctx.fillStyle = warn && Math.sin(T * 24) > 0 ? '#ff3b4a' : 'rgba(255,90,90,.45)';
        for (let x = x0 + 4; x < x0 + w; x += 12) ctx.fillRect(x, y - 1, warn ? 8 : 4, 2);
      }
      ctx.fillStyle = INK;
      for (const x of [x0, x0 + w - 6]) { ctx.fillStyle = INK; ctx.fillRect(x, y - 9, 6, 18); ctx.fillStyle = on ? '#ff3b4a' : '#8fc241'; ctx.fillRect(x + 2, y - 3, 2, 6); }
    }
  }
  saw(ctx, s, T) {
    const x = s.pos * C + C / 2, y = s.y * C + C / 2;
    ctx.globalAlpha = 0.3; disc(ctx, x + 3, y + 4, 17, '#08040c'); ctx.globalAlpha = 1;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + T * 12 * Math.sign(s.v); disc(ctx, x + Math.cos(a) * 15, y + Math.sin(a) * 15, 4, INK); }
    disc(ctx, x, y, 16, INK);
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + T * 12 * Math.sign(s.v); disc(ctx, x + Math.cos(a) * 14, y + Math.sin(a) * 14, 2, '#e4eaf2'); }
    disc(ctx, x, y, 13, '#aeb8c6'); disc(ctx, x - 1, y - 1, 10, '#d5dce6'); disc(ctx, x, y, 5, '#a3262e'); disc(ctx, x, y, 2, INK);
  }
  darkness(ctx, G, dt) {
    this.dk ||= canvas(BW, BH);
    const g = this.dk.getContext('2d'); this.glow = Math.max(0, this.glow - dt);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, BW, BH); g.fillStyle = 'rgba(8,4,14,.965)'; g.fillRect(0, 0, BW, BH);
    g.globalCompositeOperation = 'destination-out';
    const big = Math.round(this.glow * 60), p = trace(G.s, G.prevTail, G.t).heads;
    const hole = (x, y, r, a) => { g.globalAlpha = a; disc(g, x, y, r, '#000000'); };
    for (const h of p) { hole(h.x, h.y, 138 + big, 0.35); hole(h.x, h.y, 118 + big, 0.55); hole(h.x, h.y, 98 + big, 0.9); }
    for (const it of G.items) { const m = mid({ x: it.px, y: it.py }); hole(m.x, m.y, 26, 0.3); hole(m.x, m.y, 18, 0.7); }
    g.globalAlpha = 1;
    ctx.drawImage(this.dk, 0, 0);
  }
}
const RIVAL = { base: '#3a3f4d', shade: '#23262f', stripes: [{ c: '#e2473c', o: -4, w: 2 }], bands: { every: 30, len: 5, c: ['#e2473c'] }, eye: 'hollow', headc: '#3a3f4d', heads: '#23262f', acc: 'horns' };
