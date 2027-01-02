// Draws the table. Resting pieces live in one cached picture; only what moves is drawn every frame.
import { trace } from './cut.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const easeOut = (t) => 1 - (1 - t) ** 3;

// Felt and slate are drawn here; wood comes from a picture.
export function surface(kind, img) {
  const c = canvasOf(1024, 1024), x = c.getContext('2d');
  if (img) { // mirrored four ways so it repeats without a visible join
    const s = Math.min(img.naturalWidth, img.naturalHeight), ox = (img.naturalWidth - s * 1.6) / 2;
    const d = canvasOf(2048, 1280), y = d.getContext('2d');
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { y.save(); y.translate(i ? 2048 : 0, j ? 1280 : 0); y.scale(i ? -1 : 1, j ? -1 : 1); y.drawImage(img, Math.max(0, ox), 0, Math.min(img.naturalWidth, s * 1.6), s, 0, 0, 1024, 640); y.restore(); }
    return { tile: d, scale: 1.7 };
  }
  const base = { felt: [30, 92, 74], slate: [66, 80, 96] }[kind] || [30, 92, 74];
  x.fillStyle = `rgb(${base})`; x.fillRect(0, 0, 1024, 1024);
  const im = x.getImageData(0, 0, 1024, 1024), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * (kind === 'felt' ? 26 : 12); d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(im, 0, 0);
  for (let i = 0; i < (kind === 'felt' ? 5000 : 260); i++) {
    const a = Math.random() * TAU, l = kind === 'felt' ? 5 : 40 + Math.random() * 120, px = Math.random() * 1024, py = Math.random() * 1024;
    x.strokeStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.06)'; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
  }
  return { tile: c, scale: 0.9 };
}

export class View {
  constructor(canvas, table, image, { top, calm = false } = {}) {
    Object.assign(this, { canvas, table, image, top, calm });
    this.ctx = canvas.getContext('2d', { alpha: false });
    // A phone may empty the graphics memory while another app is open, and patterns keep their picture there.
    canvas.oncontextrestored = () => { this.pattern = this.linen = null; this.stale = true; };
    this.back = canvasOf(1, 1); this.bctx = this.back.getContext('2d', { alpha: false });
    this.cam = { x: table.B.w / 2, y: table.B.h / 2, s: 0.5 }; this.inset = { l: 0, r: 0, t: 0, b: 0 };
    this.w = this.h = 1; this.dpr = 1; this.stale = true; this.lastActive = ''; this.res = 0; this.queue = [];
    this.bits = []; this.hands = []; this.edgesOnly = false; this.fade = 0; this.glow = []; this.time = 0;
    this.pad = table.unit * 0.42 + 8; this.thick = clamp(table.unit * 0.04, 4, 8);
    this.lines = canvasOf(8, 8); const l = this.lines.getContext('2d'); // the linen finish on real jigsaws
    l.strokeStyle = 'rgba(255,255,255,.07)'; l.beginPath(); l.moveTo(0, 2); l.lineTo(8, 2); l.moveTo(2, 0); l.lineTo(2, 8); l.stroke();
    l.strokeStyle = 'rgba(0,0,0,.06)'; l.beginPath(); l.moveTo(0, 6); l.lineTo(8, 6); l.moveTo(6, 0); l.lineTo(6, 8); l.stroke();
    for (const p of table.pieces) { p.path = new Path2D(); trace(p.path, p); p.vx = p.vy = p.va = 0; p.flash = 0; p.fx = null; p.moving = false; p.lean = this.newLean(); p.tilt = p.g.locked || p.g.pieces.length > 1 ? 0 : p.lean; }
    for (const g of table.groups) g.lift = 0;
    table.board.lift = 0;
  }

  // Nobody lays loose pieces out dead straight. They straighten up in the hand.
  newLean() { return (Math.random() - 0.5) * 0.24; }

  // --- camera ---------------------------------------------------------------------------------------------
  resize(w, h, inset) {
    const first = this.w === 1, was = this.fitScale;
    this.w = w; this.h = h; this.inset = inset; this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const c of [this.canvas, this.back]) { c.width = Math.round(w * this.dpr); c.height = Math.round(h * this.dpr); }
    this.pattern = null;
    const T = this.table.size;
    this.fitScale = Math.min((w - inset.l - inset.r) / T.w, (h - inset.t - inset.b) / T.h);
    if (first || Math.abs(this.cam.s / was - 1) < 0.02) this.fit(); else this.bound();
    this.stale = true;
  }
  get mid() { return [(this.inset.l + this.w - this.inset.r) / 2, (this.inset.t + this.h - this.inset.b) / 2]; }
  fit() { this.cam = { x: this.table.B.w / 2, y: this.table.B.h / 2, s: this.fitScale }; this.stale = true; this.wantRes(); }
  // Glides in on the finished picture, leaving room for the results card.
  admire(inset) {
    this.inset = inset; const B = this.table.B, s = Math.min((this.w - inset.l - inset.r) / (B.w + 90), (this.h - inset.t - inset.b) / (B.h + 90));
    this.glide = { x: B.w / 2, y: B.h / 2, s }; this.res = 0; const keep = this.cam.s; this.cam.s = s; this.wantRes(); this.cam.s = keep;
  }
  toWorld(x, y) { const [mx, my] = this.mid; return [(x - mx) / this.cam.s + this.cam.x, (y - my) / this.cam.s + this.cam.y]; }
  toScreen(x, y) { const [mx, my] = this.mid; return [(x - this.cam.x) * this.cam.s + mx, (y - this.cam.y) * this.cam.s + my]; }
  get zoomed() { return this.cam.s / this.fitScale > 1.03; }
  zoom(f, x, y) {
    const [wx, wy] = this.toWorld(x, y), top = Math.max(this.fitScale * 3, 190 / this.table.unit);
    this.cam.s = clamp(this.cam.s * f, this.fitScale, top);
    const [nx, ny] = this.toWorld(x, y); this.cam.x += wx - nx; this.cam.y += wy - ny; this.bound(); this.wantRes();
  }
  pan(dx, dy) { this.cam.x -= dx / this.cam.s; this.cam.y -= dy / this.cam.s; this.bound(); }
  bound() {
    const T = this.table, vw = (this.w - this.inset.l - this.inset.r) / this.cam.s, vh = (this.h - this.inset.t - this.inset.b) / this.cam.s;
    const lim = (c, mid, size, v) => (v >= size ? mid : clamp(c, mid - (size - v) / 2, mid + (size - v) / 2));
    this.cam.x = lim(this.cam.x, T.B.w / 2, T.size.w, vw); this.cam.y = lim(this.cam.y, T.B.h / 2, T.size.h, vh); this.stale = true;
  }

  // --- piece pictures -------------------------------------------------------------------------------------
  wantRes() {
    const need = this.cam.s * this.dpr, r = need < 0.62 ? 0.75 : need < 1.1 ? 1.2 : 1.7;
    if (r <= this.res) return;
    this.res = r; this.queue = [...this.table.pieces];
  }
  build(all) {
    const t0 = performance.now();
    while (this.queue.length && (all || performance.now() - t0 < 5)) { this.sprite(this.queue.pop()); this.stale = true; }
  }
  sprite(p) {
    const { cw, ch } = this.table.die, { pad, res } = this, w = cw + pad * 2, h = ch + pad * 2, B = this.table.B;
    const q = p.g.q, make = (r) => { const c = canvasOf(w * r, h * r), x = c.getContext('2d'); x.setTransform(r, 0, 0, r, c.width / 2, c.height / 2); return [c, x]; };
    const [face, x] = make(res);
    x.save(); x.clip(p.path); x.imageSmoothingQuality = 'high';
    const L = Math.max(0, p.hx - w / 2), T = Math.max(0, p.hy - h / 2), R = Math.min(B.w, p.hx + w / 2), D = Math.min(B.h, p.hy + h / 2);
    const kx = this.image.naturalWidth / B.w, ky = this.image.naturalHeight / B.h;
    x.drawImage(this.image, L * kx, T * ky, (R - L) * kx, (D - T) * ky, L - p.hx, T - p.hy, R - L, D - T);
    if (res > 0.8) { x.fillStyle = this.linen || (this.linen = x.createPattern(this.lines, 'repeat')); x.fillRect(-w / 2, -h / 2, w, h); }
    // Rolled edges: light from the top left, whichever way the piece is turned.
    const [lx, ly] = [[1, 1], [1, -1], [-1, -1], [-1, 1]][q], u = this.table.unit, e = clamp(u * 0.013, 1.3, 2.6);
    x.lineJoin = 'round';
    x.translate(-lx * e, -ly * e); x.strokeStyle = 'rgba(12,8,20,.5)'; x.lineWidth = e * 2; x.stroke(p.path);
    x.translate(lx * e * 2, ly * e * 2); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = e * 1.7; x.stroke(p.path);
    x.restore();
    p.face = face; p.faceQ = q;
    if (!p.base) {
      const [base, y] = make(0.75); y.fillStyle = '#7b6a57'; y.fill(p.path); p.base = base;
      const [card, k] = make(0.6); k.fillStyle = '#b9aa94'; k.fill(p.path); k.strokeStyle = 'rgba(60,45,30,.5)'; k.lineWidth = 3; k.stroke(p.path); p.card = card;
      const [shade, s] = make(0.3); s.shadowColor = '#000'; s.shadowBlur = u * 0.09 * 0.3 + 2; s.shadowOffsetX = 5000; s.translate(-5000 / 0.3, 0); s.fill(p.path); p.shade = shade;
    }
  }

  // --- movement -------------------------------------------------------------------------------------------
  // The rules move pieces at once; the eye gets the rest of the way over a few frames.
  slide(p, dx, dy, a = 0) { p.vx += dx; p.vy += dy; p.va += a; p.moving = true; }
  spark(p) { p.flash = 1; p.moving = true; }
  pour() {
    const B = this.table.B;
    for (const g of this.table.groups) for (const p of g.pieces) {
      const a = Math.random() * TAU, d = Math.random() * this.table.unit * 1.6;
      p.fx = { kind: 'pour', t: -Math.random() * 0.55, dur: 0.7 + Math.random() * 0.35, x: B.w / 2 + Math.cos(a) * d, y: B.h / 2 + Math.sin(a) * d * 0.7, a: (Math.random() - 0.5) * 7, back: Math.random() < 0.55 };
      p.moving = true;
    }
  }
  wave() {
    for (const p of this.table.pieces) { p.fx = { kind: 'wave', t: -(p.c / this.table.level.cols + p.r / this.table.level.rows) * 0.9, dur: 0.6 }; p.moving = true; }
  }
  burst(x, y, n, colours, power = 1) {
    if (this.calm) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (120 + Math.random() * 420) * power; this.bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160 * power, t: 0, life: 0.5 + Math.random() * 0.5 * power, r: Math.random() * TAU, s: 6 + Math.random() * 9, c: colours[i % colours.length] }); }
  }

  step(dt) {
    this.time += dt;
    if (this.glide) {
      const g = this.glide, k = 1 - Math.exp(-dt * 4); for (const n of ['x', 'y', 's']) this.cam[n] += (g[n] - this.cam[n]) * k;
      if (Math.abs(g.s - this.cam.s) < 0.0005 && Math.abs(g.x - this.cam.x) < 0.3) { Object.assign(this.cam, { x: g.x, y: g.y, s: g.s }); this.glide = null; } this.stale = true;
    }
    const k = Math.exp(-dt * 16);
    for (const g of [this.table.board, ...this.table.groups]) {
      const want = g.held ? 1 : 0; g.lift = g.lift ?? 0;
      if (g.lift !== want) { g.lift += (want - g.lift) * (1 - Math.exp(-dt * 18)); if (Math.abs(g.lift - want) < 0.01) g.lift = want; }
    }
    for (const p of this.table.pieces) {
      if (p.faceQ !== p.g.q && p.face) this.sprite(p);
      const lean = !p.g.locked && p.g.pieces.length === 1 && !p.g.held && p.g.pocket == null ? p.lean : 0;
      if (p.g.held && lean === 0 && Math.abs(p.tilt) < 0.01) p.lean = this.newLean();
      if (p.tilt !== lean) { p.moving = true; p.tilt += (lean - p.tilt) * (1 - Math.exp(-dt * 13)); if (Math.abs(p.tilt - lean) < 0.002) p.tilt = lean; }
      if (!p.moving) continue;
      p.vx *= k; p.vy *= k; p.va *= Math.exp(-dt * 14); p.flash = Math.max(0, p.flash - dt * 2.2);
      if (p.fx) { p.fx.t += dt; if (p.fx.kind === 'wave' && p.fx.t > 0 && !p.fx.lit) { p.fx.lit = true; p.flash = 0.8; } if (p.fx.t >= p.fx.dur) p.fx = null; }
      if (!p.fx && !p.flash && p.tilt === lean && Math.abs(p.vx) + Math.abs(p.vy) < 0.3 && Math.abs(p.va) < 0.004) { p.vx = p.vy = p.va = 0; p.moving = false; }
    }
    const f = this.edgesOnly ? 1 : 0;
    if (this.fade !== f) { this.fade = Math.abs(f - this.fade) < 0.02 ? f : this.fade + (f - this.fade) * (1 - Math.exp(-dt * 12)); this.stale = true; }
    for (const b of this.bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 700 * dt; b.vx *= 0.985; b.r += dt * 6; }
    this.bits = this.bits.filter((b) => b.t < b.life);
    this.glow = this.glow.filter((g) => (g.t -= dt) > 0);
  }

  // --- drawing --------------------------------------------------------------------------------------------
  world(ctx) { const d = this.dpr, s = this.cam.s * d, [mx, my] = this.mid; ctx.setTransform(s, 0, 0, s, mx * d - this.cam.x * s, my * d - this.cam.y * s); }

  place(p) {
    const [x, y] = this.table.pos(p), o = { x: x + p.vx, y: y + p.vy, a: (p.g.q * Math.PI) / 2 + p.va + p.tilt, up: p.g.lift || 0, k: 1, fx: 1, back: false };
    if (p.fx?.kind === 'pour') {
      const t = clamp(p.fx.t / p.fx.dur, 0, 1), e = easeOut(t);
      o.x = p.fx.x + (x - p.fx.x) * e; o.y = p.fx.y + (y - p.fx.y) * e; o.a += p.fx.a * (1 - e); o.up = Math.sin(Math.PI * t) * 1.5;
      if (p.fx.back) { const c = Math.cos(Math.PI * (1 - clamp(t * 1.5, 0, 1))); o.fx = Math.max(0.06, Math.abs(c)); o.back = c < 0; }
      if (p.fx.t < 0) o.up = 0;
    } else if (p.fx?.kind === 'wave' && p.fx.t > 0) o.up = Math.sin(Math.PI * clamp(p.fx.t / p.fx.dur, 0, 1)) * 0.8;
    o.k = 1 + o.up * 0.035;
    return o;
  }
  ghost(p) { return this.fade && !p.flats && !p.g.locked && p.g.pieces.length === 1 && !p.g.held ? 1 - this.fade * 0.9 : 1; }

  pieces(ctx, list) {
    const s = this.cam.s * this.dpr, [mx, my] = this.mid, ox = mx * this.dpr - this.cam.x * s, oy = my * this.dpr - this.cam.y * s;
    const { cw, ch } = this.table.die, w = cw + this.pad * 2, h = ch + this.pad * 2, u = this.table.unit;
    const L = -w, T = -h, R = this.canvas.width + w, D = this.canvas.height + h;
    const items = [];
    for (const p of list) {
      if (p.g.pocket != null || !p.face) continue;
      const o = this.place(p); o.p = p; o.al = this.ghost(p); o.X = o.x * s + ox; o.Y = o.y * s + oy;
      if (o.X > L && o.X < R && o.Y > T && o.Y < D) items.push(o);
    }
    const draw = (img, o, dx, dy, k, al) => {
      const c = Math.cos(o.a) * s * k, n = Math.sin(o.a) * s * k;
      ctx.globalAlpha = al; ctx.setTransform(c * o.fx, n * o.fx, -n, c, o.X + dx * s, o.Y + dy * s); ctx.drawImage(img, -w / 2, -h / 2, w, h);
    };
    for (const o of items) draw(o.p.shade, o, u * (0.025 + o.up * 0.12), u * (0.05 + o.up * 0.24), o.k * (1 + o.up * 0.05), (0.62 - Math.min(0.25, o.up * 0.2)) * o.al);
    for (const o of items) draw(o.p.base, o, 0, this.thick, o.k, o.al);
    for (const o of items) draw(o.back ? o.p.card : o.p.face, o, 0, 0, o.k, o.al);
    ctx.globalCompositeOperation = 'lighter';
    for (const o of items) if (o.p.flash) draw(o.p.face, o, 0, 0, o.k, o.p.flash * 0.75);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }

  ground(ctx) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!this.pattern) this.pattern = ctx.createPattern(this.top.tile, 'repeat');
    this.world(ctx);
    const [x0, y0] = this.toWorld(0, 0), [x1, y1] = this.toWorld(this.w, this.h), k = this.top.scale;
    ctx.save(); ctx.scale(k, k); ctx.fillStyle = this.pattern; ctx.fillRect(x0 / k, y0 / k, (x1 - x0) / k, (y1 - y0) / k); ctx.restore();
    // The mat: felt with a stitched rim and a tray the size of the picture.
    const B = this.table.B, m = 26, rr = (a, b, c, d, r) => { ctx.beginPath(); ctx.roundRect(a, b, c, d, r); };
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 26 * this.cam.s * this.dpr; ctx.shadowOffsetY = 8 * this.cam.s * this.dpr;
    ctx.fillStyle = '#22304f'; rr(-m, -m, B.w + 2 * m, B.h + 2 * m, 18); ctx.fill(); ctx.restore();
    ctx.setLineDash([13, 9]); ctx.lineWidth = 2.6; ctx.strokeStyle = 'rgba(255,214,120,.75)'; rr(-m + 9, -m + 9, B.w + 2 * m - 18, B.h + 2 * m - 18, 12); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#19243d'; ctx.fillRect(0, 0, B.w, B.h);
    if (this.table.level.guide) { ctx.globalAlpha = this.table.level.guide; ctx.drawImage(this.image, 0, 0, B.w, B.h); ctx.globalAlpha = 1; }
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.strokeRect(1.5, 1.5, B.w - 3, B.h - 3);
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.strokeRect(-1, -1, B.w + 2, B.h + 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const W = this.canvas.width, H = this.canvas.height, v = ctx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.56);
    v.addColorStop(0, 'rgba(8,6,22,0)'); v.addColorStop(1, 'rgba(8,6,22,.42)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }

  // Bottom to top: the laid picture, then big lumps, then single pieces, so nothing small gets buried.
  order(gs) { return gs.sort((a, b) => (b.locked - a.locked) || (b.pieces.length > 1) - (a.pieces.length > 1) || a.z - b.z); }

  draw() {
    this.build();
    const all = this.order([this.table.board, ...this.table.groups]);
    let sig = this.table.version + ':';
    const isActive = (p) => p.moving || p.g.held || p.g.lift > 0;
    for (const g of all) for (const p of g.pieces) if (isActive(p)) sig += p.id + ',';
    if (sig !== this.lastActive || this.stale) {
      this.lastActive = sig; this.stale = false;
      this.ground(this.bctx);
      const rest = (g) => g.pieces.filter((p) => !isActive(p));
      for (const g of all) if (g.locked || g.pieces.length > 1) this.pieces(this.bctx, rest(g));
      this.single(this.bctx, all.filter((g) => !g.locked && g.pieces.length === 1).flatMap(rest));
    }
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(this.back, 0, 0);
    const act = all.filter((g) => g.pieces.some(isActive));
    act.sort((a, b) => (a.lift || 0) - (b.lift || 0));
    for (const g of act) this.pieces(ctx, g.pieces.filter(isActive));
    this.world(ctx);
    for (const g of this.glow) {
      if (g.p.g.pocket != null) continue;
      const o = this.place(g.p), a = Math.min(1, g.t * 2) * (0.6 + 0.4 * Math.sin(this.time * 7));
      ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.a); ctx.lineJoin = 'round';
      ctx.strokeStyle = `rgba(255,205,60,${a * 0.45})`; ctx.lineWidth = 16; ctx.stroke(g.p.path); ctx.strokeStyle = `rgba(255,246,200,${a})`; ctx.lineWidth = 5; ctx.stroke(g.p.path); ctx.restore();
    }
    if (this.ring) { const r = this.ring; ctx.lineWidth = 6; ctx.strokeStyle = `rgba(255,205,60,${0.5 + 0.4 * Math.sin(this.time * 7)})`; ctx.strokeRect(r[0], r[1], r[2], r[3]); }
    for (const b of this.bits) { ctx.save(); ctx.globalAlpha = 1 - (b.t / b.life) ** 2; ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66); ctx.restore(); }
    for (const h of this.hands) if (h.hand.out > 0.02) this.hand(ctx, h);
  }
  single(ctx, list) { // each loose piece casts its shadow on the ones beneath it
    for (let i = 0; i < list.length; i++) this.pieces(ctx, [list[i]]);
  }

  // Another player's hand, reaching in from their side of the table.
  hand(ctx, { hand: h, seat, who }) {
    const k = Math.max(this.table.unit * 0.0105, 0.46 / this.cam.s, 1.05), a = Math.atan2(seat.y - h.y, seat.x - h.x);
    const flip = Math.cos(a) > 0 ? -1 : 1, ink = 'rgba(40,24,30,.88)';
    ctx.save(); ctx.globalAlpha = h.out; ctx.translate(h.x, h.y - (h.up ? this.table.unit * 0.02 : 0)); ctx.scale(k, k);
    ctx.save(); ctx.translate(8, 14); ctx.rotate(a); ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(58, 0, 52, 30, 0, 0, TAU); ctx.fill(); ctx.restore();
    ctx.rotate(a); ctx.scale(1, flip); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const g = ctx.createLinearGradient(95, 0, 300, 0); g.addColorStop(0, who.sleeve); g.addColorStop(0.35, who.sleeve); g.addColorStop(1, who.sleeve + '00');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(92, -25); ctx.quadraticCurveTo(180, -38, 300, -44); ctx.lineTo(300, 44); ctx.quadraticCurveTo(180, 36, 92, 25); ctx.closePath(); ctx.fill();
    const o = ctx.createLinearGradient(95, 0, 260, 0); o.addColorStop(0, ink); o.addColorStop(1, 'rgba(40,24,30,0)'); ctx.strokeStyle = o; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(92, -25); ctx.quadraticCurveTo(180, -38, 300, -44); ctx.moveTo(92, 25); ctx.quadraticCurveTo(180, 36, 300, 44); ctx.moveTo(122, -12); ctx.quadraticCurveTo(136, 0, 130, 16); ctx.stroke();
    const bone = (pts, w, fill = who.skin) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); ctx.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); ctx.strokeStyle = ink; ctx.lineWidth = w + 5; ctx.stroke(); ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke(); };
    bone([90, 0, 75, 0, 66, 0], 34);
    bone([52, -24, 36, -30, 26, -22], 12); bone([48, -17, 26, -27, 15, -17], 13);
    ctx.beginPath(); ctx.ellipse(58, -1, 29, 25, 0, 0, TAU); ctx.fillStyle = who.skin; ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke(); ctx.fill();
    bone([62, 16, 34, 30, 9, 8], 14);
    bone([44, -9, 20, -22, 3, -4], 13.5);
    ctx.strokeStyle = who.skin; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(62, 14); ctx.lineTo(54, 18); ctx.moveTo(50, -8); ctx.lineTo(42, -10); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(7, -7, 4.5, 3, -0.7, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.roundRect(84, -30, 19, 60, 7); ctx.fillStyle = who.cuff; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.restore();
  }

  // Topmost loose piece under a screen point. slop: extra reach in pixels, for fingers.
  hit(x, y, slop = 0) {
    const [wx, wy] = this.toWorld(x, y), gs = this.order([...this.table.groups]).reverse(), u = this.table.unit, c = this.bctx;
    const seen = (p) => p.g.pocket == null && this.ghost(p) > 0.5;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    let near = null, nd = slop / this.cam.s;
    for (const g of gs) for (let i = g.pieces.length - 1; i >= 0; i--) {
      const p = g.pieces[i], [px, py] = this.table.pos(p), dx = wx - px, dy = wy - py;
      if (Math.abs(dx) > u * 1.4 || Math.abs(dy) > u * 1.4 || !seen(p)) continue;
      const q = g.q, lx = q === 0 ? dx : q === 1 ? dy : q === 2 ? -dx : -dy, ly = q === 0 ? dy : q === 1 ? -dx : q === 2 ? -dy : dx;
      if (c.isPointInPath(p.path, lx, ly)) { c.restore(); return p; }
      const d = Math.hypot(dx, dy) - u * 0.5; if (d < nd) { nd = d; near = p; }
    }
    c.restore(); return near;
  }
}
