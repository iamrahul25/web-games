// Drawing. The desk and floor are painted once onto a back canvas; pens are pre-drawn sprites.
// Each frame only stamps a handful of images, which keeps weak phones smooth.
import { DESK_W, DESK_H } from './physics.js';
import { hasCap, hash } from './data.js';

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
const dark = (hex) => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 130; };

function tube(ctx, colour, r, shine = 0.55) {
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, shade(colour, -0.18));
  g.addColorStop(0.26, shade(colour, shine));
  g.addColorStop(0.5, colour);
  g.addColorStop(1, shade(colour, -0.45));
  return g;
}
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

/** Draw a pen lying along x, tip pointing right, centred on 0,0. */
export function drawPen(ctx, pen, look, L, r) {
  const body = look.body || pen.body, cap = look.cap || pen.cap;
  const capPos = hasCap(pen) ? look.capPos || 'tail' : 'none';
  const x0 = -L / 2, x1 = L / 2, st = pen.style;
  const tipLen = st === 'marker' ? L * 0.1 : st === 'reed' ? L * 0.17 : st === 'fountain' ? L * 0.15 : L * 0.12;
  const b1 = x1 - tipLen;            // where the barrel ends and the tip starts
  const outline = 'rgba(20,14,10,.55)';
  ctx.save();
  ctx.lineWidth = 1; ctx.lineJoin = 'round';

  // tip
  if (st === 'fountain') {
    ctx.fillStyle = tube(ctx, shade2(cap), r * 0.75);
    ctx.beginPath(); ctx.moveTo(b1 - 2, -r * 0.72); ctx.quadraticCurveTo(b1 + tipLen * 0.55, -r * 0.72, x1, 0);
    ctx.quadraticCurveTo(b1 + tipLen * 0.55, r * 0.72, b1 - 2, r * 0.72); ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,0,.8)'; ctx.beginPath(); ctx.moveTo(b1 + tipLen * 0.35, 0); ctx.lineTo(x1, 0); ctx.stroke();
  } else if (st === 'reed') {
    ctx.fillStyle = tube(ctx, shade2(body), r);
    ctx.beginPath(); ctx.moveTo(b1 - 1, -r * 0.92); ctx.lineTo(x1, -r * 0.2); ctx.lineTo(x1, r * 0.25); ctx.lineTo(b1 - 1, r * 0.92); ctx.fill();
    ctx.fillStyle = '#17120e'; ctx.beginPath(); ctx.moveTo(x1 - 9, -r * 0.42); ctx.lineTo(x1, -r * 0.2); ctx.lineTo(x1, r * 0.25); ctx.lineTo(x1 - 9, r * 0.46); ctx.fill();
  } else if (st === 'marker') {
    ctx.fillStyle = '#2a2a2e'; rr(ctx, b1 - 2, -r * 0.62, tipLen * 0.65, r * 1.24, 2); ctx.fill();
    ctx.fillStyle = cap; rr(ctx, b1 + tipLen * 0.5, -r * 0.34, tipLen * 0.5, r * 0.68, 3); ctx.fill();
  } else {
    const wood = st === 'pencil';
    ctx.fillStyle = tube(ctx, wood ? '#e3bd86' : st === 'metal' ? '#c7ced4' : st === 'ball' ? '#d9b25a' : shade2(cap), r * 0.8);
    ctx.beginPath(); ctx.moveTo(b1 - 1, -r * (wood ? 0.95 : 0.8)); ctx.lineTo(x1 - 3, -1.5); ctx.lineTo(x1, 0); ctx.lineTo(x1 - 3, 1.5); ctx.lineTo(b1 - 1, r * (wood ? 0.95 : 0.8)); ctx.fill();
    ctx.fillStyle = wood ? '#1c1a1a' : '#6e6a62';
    ctx.beginPath(); ctx.moveTo(x1 - 7, -2.6); ctx.lineTo(x1, -0.4); ctx.lineTo(x1, 0.4); ctx.lineTo(x1 - 7, 2.6); ctx.fill();
  }

  // barrel
  const bx = x0 + 1, bw = b1 - bx;
  if (st === 'clear') {
    ctx.fillStyle = shade(body, 0.35); ctx.globalAlpha = 0.78; rr(ctx, bx, -r * 0.92, bw, r * 1.84, r * 0.4); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = cap; rr(ctx, bx + 8, -r * 0.24, bw - 6, r * 0.48, 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(bx + 4, -r * 0.7, bw - 8, r * 0.26);
  } else {
    ctx.fillStyle = tube(ctx, body, r, st === 'metal' ? 0.85 : 0.5);
    rr(ctx, bx, -r * 0.94, bw, r * 1.88, st === 'reed' ? r * 0.5 : r * 0.4); ctx.fill();
  }
  ctx.save();
  rr(ctx, bx, -r * 0.94, bw, r * 1.88, r * 0.4); ctx.clip();
  if (st === 'pencil') {
    ctx.fillStyle = cap; ctx.fillRect(bx, -r * 0.4, bw, r * 0.24); ctx.fillRect(bx, r * 0.24, bw, r * 0.24);
    ctx.fillRect(bx, -r, 9, r * 2); ctx.fillStyle = '#efe9da'; ctx.fillRect(bx + 9, -r, 3, r * 2);
  }
  if (st === 'reed') { ctx.fillStyle = 'rgba(60,30,8,.5)'; for (const p of [0.16, 0.47, 0.8]) ctx.fillRect(bx + bw * p, -r, 2.5, r * 2); }
  if (st === 'metal') { ctx.fillStyle = 'rgba(40,50,60,.45)'; for (const p of [0.5, 0.53, 0.56]) ctx.fillRect(bx + bw * p, -r, 1.6, r * 2); }
  if (st === 'jumbo') ['#cf2e2e', '#1f4fd1', '#18181c', '#2f9e57'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(bx, -r + i * r * 0.5, 22, r * 0.5); });
  paintPattern(ctx, look.pattern, bx + bw * 0.36, bw * 0.4, r, body, cap, look.tag);
  ctx.restore();

  if (st === 'grip' || st === 'jumbo') {
    const gw = L * 0.19; ctx.fillStyle = tube(ctx, cap, r, 0.3); rr(ctx, b1 - gw, -r, gw, r * 2, 3); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 1; i < 6; i++) ctx.fillRect(b1 - gw + i * gw / 6, -r, 1.6, r * 2);
  }
  if (st === 'click') {
    ctx.fillStyle = tube(ctx, cap, r); rr(ctx, b1 - 10, -r, 12, r * 2, 2); ctx.fill();
    rr(ctx, x0, -r * 0.45, 12, r * 0.9, 3); ctx.fill();
    ctx.fillRect(x0 + 14, -r * 0.24, L * 0.24, r * 0.48);
  }

  // cap and clip
  if (capPos === 'tail' || capPos === 'tip') {
    const cw = L * 0.33, onTip = capPos === 'tip', cx = onTip ? x1 - cw : x0;
    ctx.fillStyle = tube(ctx, cap, r * 1.04, 0.45); rr(ctx, cx, -r, cw, r * 2, onTip ? [2, r * 0.7, r * 0.7, 2] : [r * 0.7, 2, 2, r * 0.7]); ctx.fill();
    ctx.fillStyle = st === 'fountain' || st === 'metal' ? '#e9cf86' : shade(cap, -0.35);
    ctx.fillRect(onTip ? cx : cx + cw - 3, -r, 3, r * 2);
    rr(ctx, onTip ? cx + 2 : cx + 6, -r * 0.22, cw - 8, r * 0.44, 2); ctx.fill();
  } else if (capPos === 'off') {
    ctx.fillStyle = shade(cap, -0.1); rr(ctx, x0, -r * 0.8, 7, r * 1.6, 2); ctx.fill();
  }
  ctx.strokeStyle = outline; ctx.globalAlpha = 0.5; rr(ctx, bx, -r * 0.94, bw, r * 1.88, r * 0.4); ctx.stroke();
  ctx.restore();
}
// Tip colour that never disappears against a very dark cap.
const shade2 = (hex) => (dark(hex) ? '#b9b4a8' : hex);

function paintPattern(ctx, pattern, x, w, r, body, cap, tag) {
  if (!pattern || pattern === 'plain') return;
  const ink = cap === body ? (dark(body) ? '#ffffff' : '#18181c') : cap;
  ctx.fillStyle = ink; ctx.globalAlpha = 0.92;
  if (pattern === 'stripes') for (let i = 0; i < 5; i++) ctx.fillRect(x + i * w / 5, -r, w / 11, r * 2);
  if (pattern === 'spiral') for (let i = 0; i < 7; i++) {
    const s = x + i * w / 7; ctx.beginPath(); ctx.moveTo(s, r); ctx.lineTo(s + w / 14, r); ctx.lineTo(s + w / 14 + r, -r); ctx.lineTo(s + r, -r); ctx.fill();
  }
  if (pattern === 'dots') for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(x + (i + 0.5) * w / 8, (i % 2 ? 0.38 : -0.38) * r, r * 0.24, 0, 7); ctx.fill(); }
  if (pattern === 'check') for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) ctx.fillRect(x + i * w / 12, -r + j * r * 0.67, w / 12, r * 0.67);
  if (pattern === 'tiranga') ['#ff8f1f', '#ffffff', '#138a3d'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(x + i * w / 3, -r, w / 3, r * 2); });
  if (pattern === 'bolt') for (let i = 0; i < 3; i++) {
    const s = x + i * w / 3; ctx.beginPath(); ctx.moveTo(s, 1); ctx.lineTo(s + w * 0.17, -r * 0.7); ctx.lineTo(s + w * 0.14, -0.5); ctx.lineTo(s + w * 0.28, -1); ctx.lineTo(s + w * 0.11, r * 0.75); ctx.lineTo(s + w * 0.14, 1); ctx.fill();
  }
  if (pattern === 'name') {
    ctx.fillStyle = '#fffdf2'; ctx.fillRect(x, -r * 0.72, w, r * 1.44); ctx.fillStyle = '#c33'; ctx.fillRect(x + 3, -r * 0.72, 1, r * 1.44);
    ctx.fillStyle = '#1b3fa8'; ctx.font = `700 ${r * 1.15}px system-ui,sans-serif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    ctx.fillText((tag || 'Mera Pen').slice(0, 10), x + w / 2 + 1, 0.5, w - 8);
  }
  ctx.globalAlpha = 1;
}

/** Fit a pen into a preview canvas. */
export function paintPreview(canvas, pen, look, tilt = 0) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  const span = Math.abs(Math.cos(tilt)) * 200 + Math.abs(Math.sin(tilt)) * 30, rise = Math.abs(Math.sin(tilt)) * 200 + 34;
  const k = Math.min(w / span, h / rise) * dpr;
  ctx.translate(canvas.width / 2, canvas.height / 2); ctx.rotate(tilt); ctx.scale(k, k);
  ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.roundRect(-pen.L / 2 + 2, -pen.r + 5, pen.L, pen.r * 2, pen.r); ctx.fill();
  drawPen(ctx, pen, look, pen.L, pen.r);
}

function drawProp(ctx, b) {
  const { L, r } = b;
  if (b.kind === 'eraser') {
    ctx.fillStyle = '#f6f3ea'; rr(ctx, -L / 2, -r, L, r * 2, 7); ctx.fill();
    ctx.fillStyle = '#2b9a63'; ctx.fillRect(-L / 2 + 14, -r, L - 14 - 9, r * 2);
    ctx.fillStyle = '#fff'; ctx.font = `800 ${r * 0.72}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RUB', 2, 1);
  } else if (b.kind === 'sharpener') {
    ctx.fillStyle = '#e5483b'; rr(ctx, -L / 2, -r, L, r * 2, 5); ctx.fill();
    ctx.fillStyle = '#c9ced2'; ctx.beginPath(); ctx.moveTo(-L / 2 + 5, -r + 5); ctx.lineTo(L / 2 - 5, -r + 9); ctx.lineTo(L / 2 - 5, r - 9); ctx.lineTo(-L / 2 + 5, r - 5); ctx.fill();
    ctx.fillStyle = '#6b7278'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#d9a514'; rr(ctx, -L / 2, -r, L, r * 2, 16); ctx.fill();
    ctx.strokeStyle = '#8f6a06'; ctx.lineWidth = 2; rr(ctx, -L / 2 + 6, -r + 6, L - 12, r * 2 - 12, 11); ctx.stroke();
    ctx.fillStyle = '#6d2f12'; ctx.font = '800 17px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('GEOMETRY BOX', 0, 1, L - 40);
  }
}

const DESK_LOOK = {
  bench: { base: '#b9793f', edge: '#74431c', carve: 'rgba(66,32,8,.62)', light: 'rgba(255,214,160,.35)' },
  baize: { base: '#2f7a55', edge: '#6b3f1d', carve: 'rgba(8,40,24,.45)', light: 'rgba(255,255,255,.10)' },
  sunmica: { base: '#b7cbd0', edge: '#6b5038', carve: 'rgba(30,60,130,.55)', light: 'rgba(255,255,255,.4)' },
  steel: { base: '#a7afb4', edge: '#5f686e', carve: 'rgba(40,48,54,.45)', light: 'rgba(255,255,255,.5)' },
};

export class Stage {
  constructor(back, front) {
    this.back = back; this.front = front;
    this.bctx = back.getContext('2d', { alpha: false });
    this.ctx = front.getContext('2d');
    this.sprites = new Map(); this.quality = 2; this.desk = 'bench'; this.cam = { s: 1, ox: 0, oy: 0, portrait: false };
  }

  /** area: free rectangle (CSS px) the desk must fit in. Portrait screens turn the desk, not the player. */
  layout(w, h, area, desk = this.desk) {
    this.desk = desk; this.w = w; this.h = h;
    const portrait = area.h > area.w;
    const dw = portrait ? DESK_H : DESK_W, dh = portrait ? DESK_W : DESK_H;
    const s = Math.min(area.w / dw, area.h / dh);
    this.cam = { s, portrait, ox: area.x + (area.w - dw * s) / 2, oy: area.y + (area.h - dh * s) / 2, pw: dw * s, ph: dh * s };
    this.dpr = Math.min(window.devicePixelRatio || 1, this.quality);
    for (const c of [this.back, this.front]) { c.width = Math.round(w * this.dpr); c.height = Math.round(h * this.dpr); }
    this.sprites.clear();
    this.paintBack();
  }
  toScreen(x, y) {
    const c = this.cam;
    return c.portrait ? { x: c.ox + y * c.s, y: c.oy + (DESK_W - x) * c.s } : { x: c.ox + x * c.s, y: c.oy + y * c.s };
  }
  toWorld(px, py) {
    const c = this.cam;
    return c.portrait ? { x: DESK_W - (py - c.oy) / c.s, y: (px - c.ox) / c.s } : { x: (px - c.ox) / c.s, y: (py - c.oy) / c.s };
  }
  /** Screen direction (dx,dy) to desk direction. */
  dirToWorld(dx, dy) { return this.cam.portrait ? { x: -dy, y: dx } : { x: dx, y: dy }; }

  paintBack() {
    const { bctx: g, cam: c, dpr } = this;
    const D = DESK_LOOK[this.desk];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // mosaic (terrazzo) classroom floor
    g.fillStyle = '#39403d'; g.fillRect(0, 0, this.w, this.h);
    const chips = ['#4b534f', '#2d3331', '#5a5d55', '#454038', '#62665f'];
    const n = Math.min(900, this.w * this.h / 700);
    for (let i = 0; i < n; i++) {
      const x = hash(i, 1) * this.w, y = hash(i, 2) * this.h, z = 1.5 + hash(i, 3) * 4;
      g.fillStyle = chips[i % 5]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + z, y + z * hash(i, 4)); g.lineTo(x + z * 0.4, y + z); g.fill();
    }
    g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2; const T = 190; g.beginPath();
    for (let x = this.w / 2 % T; x < this.w; x += T) { g.moveTo(x, 0); g.lineTo(x, this.h); }
    for (let y = this.h / 2 % T; y < this.h; y += T) { g.moveTo(0, y); g.lineTo(this.w, y); }
    g.stroke();
    // shadow of the desk on the floor, then its front edge
    const { ox, oy, pw, ph, s } = c, rad = 10 * s, lip = 16 * s;
    for (let i = 4; i > 0; i--) { g.fillStyle = 'rgba(0,0,0,.13)'; g.beginPath(); g.roundRect(ox - i * 2, oy + lip - i, pw + i * 4, ph + i * 5 * s + 4, rad + i * 3); g.fill(); }
    g.fillStyle = D.edge; g.beginPath(); g.roundRect(ox, oy, pw, ph + lip, rad); g.fill();
    g.save(); g.beginPath(); g.roundRect(ox, oy, pw, ph, rad); g.clip();
    g.fillStyle = D.base; g.fillRect(ox, oy, pw, ph);
    g.translate(ox, oy); g.scale(s, s);
    const W = pw / s, H = ph / s, along = W > H;
    this.paintTop(g, W, H, along, D);
    g.restore();
    g.strokeStyle = D.light; g.lineWidth = 2; g.beginPath(); g.roundRect(ox + 1, oy + 1, pw - 2, ph - 2, rad); g.stroke();
  }

  paintTop(g, W, H, along, D) {
    const id = this.desk, len = along ? W : H, wid = along ? H : W;
    g.save();
    if (!along) { g.translate(0, H); g.rotate(-Math.PI / 2); } // now x runs along the grain
    if (id === 'bench') {
      const planks = 4;
      for (let i = 0; i < planks; i++) { g.fillStyle = `rgba(${i % 2 ? '60,25,0' : '255,205,140'},${0.05 + hash(i, 21) * 0.07})`; g.fillRect(0, i * wid / planks, len, wid / planks); }
      for (let i = 0; i < 70; i++) {
        const y = hash(i, 22) * wid, amp = 2 + hash(i, 23) * 7, x = hash(i, 25) * len * 0.5;
        g.strokeStyle = i % 3 ? 'rgba(84,42,12,.20)' : 'rgba(255,220,170,.16)'; g.lineWidth = 0.8 + hash(i, 24) * 2;
        g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + len * 0.2, y + amp, x + len * 0.35, y - amp, x + len * (0.4 + hash(i, 26) * 0.4), y); g.stroke();
      }
      g.fillStyle = 'rgba(50,22,4,.5)'; for (let i = 1; i < planks; i++) g.fillRect(0, i * wid / planks - 1, len, 2.2);
    } else if (id === 'baize') {
      for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; g.fillRect(hash(i, 31) * len, hash(i, 32) * wid, 5, 1.6); }
      g.strokeStyle = '#8a5527'; g.lineWidth = 26; g.strokeRect(0, 0, len, wid); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(14, 14, len - 28, wid - 28);
    } else if (id === 'sunmica') {
      for (let i = 0; i < 500; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.28)' : 'rgba(60,90,100,.16)'; g.beginPath(); g.arc(hash(i, 41) * len, hash(i, 42) * wid, 1 + hash(i, 43) * 2.4, 0, 7); g.fill(); }
    } else {
      for (let i = 0; i < 220; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(30,40,46,.07)'; g.fillRect(hash(i, 51) * len * 0.7, hash(i, 52) * wid, len * 0.4, 1.2); }
    }
    g.restore();

    // years of boredom, carved and inked
    const marks = [['10-B', 0.17, 0.13, 30, -0.1], ['Sir aa rahe hain', 0.7, 0.93, 22, 0.05], ['ROHIT WAS HERE', 0.78, 0.09, 19, 0.04], ['a² + b² = ?', 0.2, 0.9, 23, -0.06], ['last bench = best bench', 0.5, 0.045, 17, 0], ['37/100', 0.88, 0.5, 24, 0.22]];
    g.fillStyle = D.carve; g.strokeStyle = D.carve; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [t, x, y, z, a] of marks) { g.save(); g.translate(x * W, y * H); g.rotate(a); g.font = `700 ${z}px "Segoe Print","Bradley Hand","Chalkboard SE",cursive`; g.fillText(t, 0, 0, W * 0.4); g.restore(); }
    g.lineWidth = 2.2;
    const cx = W * 0.5, cy = H * 0.5, q = 24;
    g.save(); g.globalAlpha = 0.55; g.beginPath();
    for (const o of [-q / 2, q / 2]) { g.moveTo(cx + o, cy - q * 1.5); g.lineTo(cx + o, cy + q * 1.5); g.moveTo(cx - q * 1.5, cy + o); g.lineTo(cx + q * 1.5, cy + o); }
    g.moveTo(cx - 8, cy - 8); g.lineTo(cx + 8, cy + 8); g.moveTo(cx + 8, cy - 8); g.lineTo(cx - 8, cy + 8);
    g.moveTo(cx + 8 + q, cy - q); g.arc(cx + q, cy - q, 8, 0, 6.3); g.stroke();
    g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(W * 0.32 + 44, H * 0.74); g.arc(W * 0.32 + (i % 2) * 22, H * 0.74 + (i > 1 ? 22 : 0), 44, 0, 6.3); } g.stroke();
    g.restore();
    g.fillStyle = 'rgba(24,46,120,.4)';
    for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(W * 0.66 + (hash(i, 61) - 0.5) * 60, H * 0.72 + (hash(i, 62) - 0.5) * 46, 2 + hash(i, 63) * 9, 0, 7); g.fill(); }
  }

  sprite(b) {
    let s = this.sprites.get(b.id);
    if (s) return s;
    const pad = 4, k = this.cam.s * this.dpr;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil((b.L + pad * 2) * k); cv.height = Math.ceil((b.r * 2 + pad * 2) * k);
    const g = cv.getContext('2d'); g.scale(k, k); g.translate(b.L / 2 + pad, b.r + pad);
    if (b.kind === 'pen') drawPen(g, b.pen, b.look, b.L, b.r); else drawProp(g, b);
    s = { cv, pad }; this.sprites.set(b.id, s);
    return s;
  }

  /** Point the context at the desk; everything after this is in desk units. */
  deskSpace(scale = 1) {
    const { s, ox, oy, portrait } = this.cam, k = s * this.dpr * scale;
    if (portrait) this.ctx.setTransform(0, -k, k, 0, ox * this.dpr, (oy + DESK_W * s) * this.dpr);
    else this.ctx.setTransform(k, 0, 0, k, ox * this.dpr, oy * this.dpr);
  }
  clear() { this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.clearRect(0, 0, this.front.width, this.front.height); }

  body(b, x, y, a, drop = 0) {
    const g = this.ctx, sp = this.sprite(b), pad = sp.pad;
    // The shadow always falls down-right on screen, whichever way the desk is turned.
    const d = 5 + drop * 26, sx = this.cam.portrait ? -d : d * 0.5, sy = this.cam.portrait ? d * 0.5 : d;
    const k = 1 - drop * 0.42, ca = Math.cos(a), sa = Math.sin(a);
    g.save();
    g.globalAlpha = 0.3 * (1 - drop * 0.6); g.fillStyle = '#000';
    g.translate(x + sx, y + sy); g.rotate(a); g.scale(k, k);
    g.beginPath(); g.roundRect(-b.L / 2 - b.off, -b.r, b.L, b.r * 2, b.r); g.fill();
    g.restore();
    g.save();
    g.globalAlpha = 1 - drop * 0.35;
    g.transform(ca * k, sa * k, -sa * k, ca * k, x, y);
    g.drawImage(sp.cv, -b.L / 2 - pad - b.off, -b.r - pad, b.L + pad * 2, b.r * 2 + pad * 2);
    g.restore();
  }
  /** Clip to the floor so a falling pen slips behind the desk edge. */
  clipFloor() {
    const g = this.ctx; g.beginPath(); g.rect(-4000, -4000, 9000, 9000); g.rect(0, 0, DESK_W, DESK_H); g.clip('evenodd');
  }
}

/** Small cartoon face for a player or bot. */
export function avatar({ skin, hair, cut }) {
  const H = {
    bowl: `<path d="M13 30q-2-20 19-20t19 20q-4-9-9-9-10 3-20 0-6 0-9 9z" fill="${hair}"/>`,
    plaits: `<path d="M13 32q-3-22 19-22t19 22q-5-12-19-14-14 2-19 14z" fill="${hair}"/><path d="M13 30q-5 9-2 20M51 30q5 9 2 20" stroke="${hair}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="11" cy="50" r="3.4" fill="#cf2e2e"/><circle cx="53" cy="50" r="3.4" fill="#cf2e2e"/>`,
    spike: `<path d="M13 29l1-13 6 5 3-11 7 8 5-10 4 10 8-6-1 9 6 0-1 8q-19-9-38 0z" fill="${hair}"/>`,
    side: `<path d="M13 30q-1-20 20-20 19 1 18 20-3-8-9-9-12 1-20-3-7 3-9 12z" fill="${hair}"/>`,
    bun: `<circle cx="32" cy="9" r="7" fill="${hair}"/><path d="M13 31q-1-20 19-20t19 20q-6-13-19-13t-19 13z" fill="${hair}"/>`,
  }[cut];
  return `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 64q2-14 17-15h14q15 1 17 15z" fill="#f4f6f8"/><path d="M29 49h6l2 15h-10z" fill="#23418f"/><path d="M27 42h10v8l-5 4-5-4z" fill="${skin}"/><ellipse cx="32" cy="31" rx="17" ry="18" fill="${skin}"/>${H}<circle cx="25" cy="32" r="2.3" fill="#1a1210"/><circle cx="39" cy="32" r="2.3" fill="#1a1210"/><path d="M26 40q6 5 12 0" stroke="#1a1210" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
}

/** The game's name, spelled out in ballpoint pens. */
export function titleSvg() {
  const G = {
    P: [[8, 98, 8, 6], [8, 6, 50, 6], [50, 6, 50, 52], [50, 52, 8, 52]],
    E: [[8, 6, 8, 98], [8, 6, 52, 6], [8, 52, 44, 52], [8, 98, 52, 98]],
    N: [[8, 98, 8, 6], [8, 6, 52, 98], [52, 98, 52, 6]],
    F: [[8, 98, 8, 6], [8, 6, 52, 6], [8, 50, 44, 50]],
    I: [[8, 6, 8, 98]],
    G: [[52, 6, 8, 6], [8, 6, 8, 98], [8, 98, 52, 98], [52, 98, 52, 56], [52, 56, 32, 56]],
    H: [[8, 6, 8, 98], [52, 98, 52, 6], [8, 52, 52, 52]],
    T: [[4, 6, 56, 6], [30, 6, 30, 98]],
  };
  const word = (w, y, cap) => {
    let x = 0, out = '';
    for (const ch of w) {
      for (const [x1, y1, x2, y2] of G[ch]) {
        const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
        out += `<g transform="translate(${x + x1} ${y + y1}) rotate(${a})"><rect x="-5" y="-6.5" width="${L + 6}" height="13" rx="3" fill="#f6f2e4"/><rect x="-5" y="1.5" width="${L + 6}" height="5" rx="2" fill="#cfc7ae"/><path d="M${L} -5L${L + 9} 0L${L} 5z" fill="#d9b25a"/><rect x="-6" y="-7" width="${L * 0.36 + 6}" height="14" rx="4" fill="${cap}"/><rect x="-2" y="-2" width="${L * 0.36 - 2}" height="3.4" rx="1.5" fill="rgba(255,255,255,.45)"/></g>`;
      }
      x += ch === 'I' ? 34 : 78;
    }
    return out;
  };
  return `<svg viewBox="-12 -8 372 244" role="img" aria-label="Pen Fight">${word('PEN', 0, '#2a62ea')}${word('FIGHT', 122, '#e23b3b')}</svg>`;
}
