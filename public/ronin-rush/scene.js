import { runner } from './runner.js';
import { combat, gems, atmosphere } from './effects.js';

const TAU = Math.PI * 2;
const ink = '#191617',
  red = '#cd2612',
  white = '#fff1d6';
const scenes = ['blossom', 'winter', 'valley'].map((name) => {
  const image = new Image();
  image.src = name + '.webp';
  return image;
});
const wrap = (x, m) => ((x % m) + m) % m;
const maple = new Path2D('M0 5L-6 7 -5 4 -11 0 -6 0 -8 -6 -2 -3 0 -11 3 -3 8 -6 6 0 11 0 6 4 7 7 1 5 1 11Z');

function rect(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function disk(c, x, y, r, color) {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fillStyle = color;
  c.fill();
}
function poly(c, color, ...xy) {
  c.beginPath();
  for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function line(c, color, w, ...xy) {
  c.beginPath();
  for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}

// Render the middle distance once and wrap it independently of the roofs.
function village() {
  const layer = document.createElement('canvas');
  layer.width = 2000;
  layer.height = 400;
  const c = layer.getContext('2d');
  let seed = 351;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 120; i++) {
    const x = rand() * 2000,
      y = 230 + rand() * 100;
    const col = rand() > 0.5 ? '#6a635c' : '#514e4c';
    rect(c, x - 2, y, 4, 400 - y, col);
    for (let j = 0; j < 11; j++) {
      const w = 6 + j * 2.5;
      poly(c, col, x, y + j * 7 - 17, x + w, y + j * 7 + 10, x, y + j * 7 + 6, x - w, y + j * 7 + 9);
    }
  }
  for (let i = 0; i < 17; i++) {
    const x = i * 118 + 50,
      y = 310 + rand() * 47;
    const floors = i === 3 || i === 12 ? 5 : 1;
    if (floors > 1) rect(c, x - 1, y - 236, 2, 88, ink);
    for (let j = 0; j < floors; j++) {
      const w = floors === 1 ? 116 : 83 - j * 7,
        top = y - j * 35;
      rect(c, x - w * 0.58, top, w * 1.16, 132, '#393738');
      for (let k = -3; k <= 3; k++) rect(c, x + k * w * 0.14 - 3, top + 10, 5, 12, '#958474');
      poly(
        c,
        ink,
        x - w,
        top - 9,
        x - w * 0.75,
        top - 6,
        x - w * 0.34,
        top - 19,
        x,
        top - 32,
        x + w * 0.48,
        top - 14,
        x + w,
        top - 8,
        x + w * 0.81,
        top + 3,
        x,
        top + 7,
        x - w * 0.88,
        top + 2,
      );
      line(
        c,
        '#70645a',
        2,
        x - w,
        top - 8,
        x - w * 0.7,
        top - 4,
        x,
        top - 1,
        x + w * 0.8,
        top - 4,
        x + w,
        top - 8,
      );
    }
  }
  return layer;
}

function roofTile() {
  const tile = document.createElement('canvas');
  tile.width = 192;
  tile.height = 280;
  const c = tile.getContext('2d');
  rect(c, 0, 0, 192, 280, ink);
  for (let j = 0; j < 3; j++) {
    const y = j * 18;
    for (let i = 0; i < 8; i++) {
      const x = i * 24;
      rect(c, x, y, 22, 16, '#312c2b');
      poly(c, '#534b44', x, y, x + 20, y, x + 4, y + 4, x + 2, y + 15);
      disk(c, x + 5, y + 13, 6, ink);
      disk(c, x + 5, y + 12, 4, '#64584e');
      disk(c, x + 5, y + 13, 3, '#272122');
      line(c, '#171516', 1, x + 16, y + 3, x + 15, y + 12);
    }
  }
  rect(c, 0, 53, 192, 7, '#100f10');
  rect(c, 0, 62, 192, 3, '#453b36');
  for (let i = 0; i < 6; i++) rect(c, i * 32, 66, 14, 14, '#342b28');
  rect(c, 0, 85, 192, 4, '#393130');
  rect(c, 18, 94, 150, 170, '#2c2522');
  for (let i = 0; i < 12; i++) rect(c, 20 + i * 12, 94, 3, 180, ink);
  for (let i = 0; i < 12; i++) rect(c, 14, 97 + i * 16, 162, 4, ink);
  rect(c, 0, 0, 192, 4, ink);
  return tile;
}

function blade(c, x, y, r, t) {
  c.save();
  c.translate(x, y);
  c.rotate(t * 5);
  for (let i = 0; i < 10; i++) {
    c.rotate(TAU / 10);
    poly(c, ink, -6, -r * 0.57, 3, -r, 10, -r * 0.46);
    poly(c, red, -6, -r * 0.57, 3, -r, -1, -r * 0.55);
  }
  disk(c, 0, 0, r * 0.66, ink);
  disk(c, 0, 0, r * 0.44, red);
  disk(c, 0, 0, r * 0.3, ink);
  poly(c, white, 0, -5, 5, 0, 0, 5, -5, 0);
  c.restore();
}
function mark(c, action, y) {
  c.save();
  c.translate(0, -y);
  disk(c, 0, 0, 20, white);
  disk(c, 0, 0, 17, action === 'dash' ? red : ink);
  if (action === 'dash') {
    for (const x of [-8, 0]) line(c, white, 3, x, -7, x + 7, 0, x, 7);
  } else if (action === 'double') {
    for (const y of [0, 8]) line(c, white, 3, -8, y, 0, y - 8, 8, y);
  } else {
    if (action === 'slide') c.rotate(Math.PI);
    line(c, white, 3, -8, 1, 0, -7, 8, 1);
    line(c, white, 3, 0, -6, 0, 9);
  }
  c.restore();
}
function obstacle(c, o, t) {
  const w = o.width / 2;
  switch (o.kind) {
    case 'spikes':
    case 'stakes':
      for (let i = -w; i < w - 2; i += o.kind === 'stakes' ? 21 : 24) {
        poly(c, ink, i, 0, i + 12, -53, i + 22, 0);
        poly(c, '#736259', i, 0, i + 12, -53, i + 9, -9);
        poly(c, red, i + 7, -32, i + 12, -55, i + 16, -32, i + 11, -27);
      }
      rect(c, -w - 4, -9, w * 2 + 8, 9, ink);
      rect(c, -w, -6, w * 2, 3, red);
      break;
    case 'wheel':
      blade(c, 0, -34, 37, -t);
      break;
    case 'blades':
      blade(c, -17, -83 + Math.sin(t * 4) * 3, 34, t);
      blade(c, 22, -83, 32, -t);
      break;
    case 'gate':
      // The trestle sits on the far side, with a clear opening under the beam.
      for (const x of [-44, 44]) {
        rect(c, x - 7, -306, 14, 244, ink);
        rect(c, x - 5, -300, 5, 232, '#62392d');
        for (let j = 0; j < 6; j++) rect(c, x - 9, -261 + j * 30, 18, 5, red);
      }
      poly(c, ink, -86, -318, 0, -309, 86, -318, 76, -299, 0, -293, -76, -299);
      rect(c, -68, -280, 136, 10, ink);
      rect(c, -44, -258, 88, 170, '#30292a');
      for (let j = 0; j < 8; j++) rect(c, -42, -255 + j * 22, 84, 2, '#66554a');
      rect(c, -58, -86, 116, 18, ink);
      for (let i = -50; i < 50; i += 20) poly(c, red, i, -68, i + 20, -68, i + 10, -49);
      break;
    case 'wall':
      rect(c, -27, -330, 54, 330, red);
      for (let i = -24; i < 24; i += 10) rect(c, i, -323, 2, 320, '#9e2116');
      for (const y of [-328, -300, -64, -19]) {
        rect(c, -33, y, 66, 15, ink);
        for (const x of [-23, 23]) disk(c, x, y + 7, 2.5, '#c5985c');
      }
      for (const y of [-256, -105]) poly(c, '#ec6441', 0, y - 15, 15, y, 0, y + 15, -15, y);
      break;
    case 'chasm':
    case 'gap':
      for (const x of [-w, w]) {
        rect(c, x - 4, -29, 8, 31, ink);
        rect(c, x - 5, -24, 10, 6, red);
      }
  }
  mark(c, o.action, o.kind === 'gate' ? 152 : o.kind === 'wall' ? 181 : o.action === 'slide' ? 153 : 101);
}

export class Scene {
  constructor(canvas) {
    this.c = canvas.getContext('2d');
    this.village = village();
    this.roofs = roofTile();
    this.particles = [];
    this.shake = 0;
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.resize();
  }
  resize() {
    const c = this.c,
      ratio = Math.min(devicePixelRatio, 2, 2350 / innerWidth);
    this.w = innerWidth;
    this.h = innerHeight;
    c.canvas.width = this.w * ratio;
    c.canvas.height = this.h * ratio;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  leaves(t, menu) {
    const c = this.c,
      w = this.w,
      h = this.h;
    if (this.reduced) return;
    for (let i = 0; i < 17; i++) {
      const k = 0.4 + ((i * 43) % 9) / 10;
      const x = wrap(i * 367 - (menu ? 23 : 100) * k * t + 42 * Math.sin(i + t), w + 60) - 30;
      const y = wrap(i * 241 + 27 * t * k + 27 * Math.sin(i + t * 0.7), h + 50) - 25;
      c.save();
      c.translate(x, y);
      c.rotate(t * k + i);
      c.globalAlpha = (menu && x < w * 0.45 ? 0.14 : 0.64) * k;
      c.scale(k * Math.sin(i + t * 2) * 0.84, k * 0.74);
      c.fillStyle = i % 5 === 0 ? ink : red;
      c.fill(maple);
      c.restore();
    }
  }
  burst(type, r) {
    if (this.reduced) return;
    const large = ['save', 'break', 'hit', 'parry'].includes(type);
    if (large) this.shake = 0.14;
    for (let i = 0; i < (large ? 34 : 9); i++) {
      this.particles.push({
        x: r.x + (large ? 23 : 0),
        y: r.y + Math.random() * (large ? 140 : 9),
        vx: Math.random() * 380 - 120,
        vy: Math.random() * (large ? 500 : 170),
        life: large ? 0.49 : 0.28,
        color:
          type === 'save'
            ? '#ffc43e'
            : ['gem', 'focus', 'parry'].includes(type)
              ? '#10dfff'
              : large && i % 2
                ? red
                : ink,
        size: Math.random() * (large ? 9 : 4) + 2,
      });
    }
  }
  draw(r, t, dt) {
    const c = this.c,
      w = this.w,
      h = this.h;
    c.clearRect(0, 0, w, h);
    if (!r) {
      this.leaves(t, true);
      return;
    }
    const scale = Math.min(w / 810, h / 612);
    const W = w / scale,
      H = h / scale,
      X = W * (w < h ? 0.174 : 0.219),
      Y = H * (w < h ? 0.67 : 0.76);
    const camera = r.x - X;
    const bgW = Math.max(w * 1.08, h * 1.777);
    const paint = (image) => {
      if (image.naturalWidth) c.drawImage(image, (w - bgW) * 0.55 + Math.cos(r.x / 5300) * w * 0.034, 0, bgW, h);
    };
    if (r.transition > 0) paint(scenes[(r.zone + 2) % 3]);
    c.globalAlpha = 1 - r.transition / 1.15;
    paint(scenes[r.zone]);
    c.globalAlpha = 1;
    if (r.boss && !r.boss.complete) rect(c, 0, 0, w, h, '#38052a24');
    c.save();
    c.scale(scale, scale);
    this.shake = Math.max(0, this.shake - dt);
    if (this.shake > 0) c.translate(Math.sin(t * 200) * this.shake * 28, Math.cos(t * 180) * this.shake * 25);
    for (let i = 0; i < 7; i++) {
      const x = wrap(i * 34 + r.time * 27, W + 260) - 120;
      const y = Y * 0.48 - 32 + Math.cos(i * 4) * 24 + Math.sin(i + r.time) * 7;
      const a = Math.sin(i + r.time * 6) * 5;
      line(c, '#473e37', 1.6, x - 9, y - a, x - 3, y - 2, x, y + 1, x + 5, y - 3, x + 9, y - a);
    }
    c.globalAlpha = r.zone === 2 ? 0.4 : 0.21;
    for (let x = -wrap(r.x * 0.17, 2000); x < W; x += 2000) c.drawImage(this.village, x, Y - 317);
    c.globalAlpha = 1;
    const haze = c.createLinearGradient(0, Y - 130, 0, Y + 170);
    haze.addColorStop(0, '#fff3d900');
    haze.addColorStop(1, r.zone === 1 ? '#bbe6ff' : '#fff0d8');
    rect(c, 0, Y - 130, W, H, haze);
    // Clip the continuous tiled surface at the edges of each jump.
    c.save();
    c.beginPath();
    let edge = -10;
    const visible = r.objects.filter((o) => Math.abs(o.x - camera - W / 2) < W / 2 + o.width / 2 + 95);
    for (const o of visible)
      if (o.gap) {
        const end = o.x - camera - o.width / 2;
        if (end > edge) c.rect(edge, Y, end - edge, H);
        edge = end + o.width;
      }
    if (edge < W + 10) c.rect(edge, Y, W + 10 - edge, H);
    c.clip();
    rect(c, -10, Y, W + 20, H, ink);
    for (let x = -wrap(camera, 192); x < W + 10; x += 192) c.drawImage(this.roofs, x, Y);
    if (r.zone === 1) rect(c, 0, Y, W, 6, '#eefbff');
    // Hanging paper lanterns measure the speed of the passing eaves.
    for (let x = -wrap(camera, 384) + 92; x < W + 45; x += 384) {
      const y = Y + 94;
      const glow = c.createRadialGradient(x, y, 0, x, y, 67);
      glow.addColorStop(0, '#ff732da6');
      glow.addColorStop(1, '#ff280000');
      rect(c, x - 68, y - 68, 136, 136, glow);
      c.save();
      c.translate(x, y);
      c.fillStyle = '#eb4213';
      c.beginPath();
      c.ellipse(0, 0, 16, 23, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#ffab32';
      c.beginPath();
      c.ellipse(-2, 0, 10, 19, 0, 0, TAU);
      c.fill();
      for (let i = -3; i <= 3; i++) rect(c, -15, i * 5, 30, 1, '#772619ad');
      rect(c, -10, -25, 20, 5, ink);
      rect(c, -10, 20, 20, 6, ink);
      rect(c, -2, 26, 4, 10, red);
      c.restore();
    }
    c.restore();
    for (const o of visible) {
      if (o.broken || o.duel) continue;
      c.save();
      c.translate(o.x - camera, Y);
      obstacle(c, o, r.time);
      c.restore();
    }
    for (const g of r.gold) {
      if (g.taken || g.x - camera > W + 24) continue;
      c.save();
      c.translate(g.x - camera, Y - g.y + Math.sin(g.x + r.time * 6) * 2);
      c.scale(0.78 + 0.22 * Math.sin(r.time * 5 + g.x * 0.01), 1);
      disk(c, 0, 0, 13, '#914611');
      disk(c, 0, -1, 11, '#ffcc45');
      disk(c, 0, -1, 8.5, '#ee9421');
      line(c, '#ffef91', 2, -8, -5, -3, -10, 4, -10);
      poly(c, '#9d4516', 0, -6, 5, -1, 0, 4, -5, -1);
      c.restore();
    }
    gems(c, r, camera, Y);
    combat(c, r, W, Y, X);
    if (r.grounded) {
      c.fillStyle = '#24191566';
      c.beginPath();
      c.ellipse(X, Y, 47, 5, 0, 0, TAU);
      c.fill();
    }
    if (r.slow) {
      for (let i = 1; i <= 3; i++) runner(c, r, X - 22 * i, Y, true);
    }
    if (r.dash) {
      for (let i = 3; i > 0; i--) runner(c, r, X - i * 34, Y, true);
      for (let i = 0; i < 9; i++)
        rect(c, X - 150 - i * 5, Y - r.y - 8 - i * 9, 128 + Math.sin(i) * 33, 2, i % 2 ? red : white);
      poly(c, white, X - 33, Y - r.y - 28, X + 124, Y - r.y - 75, X + 61, Y - r.y - 43, X - 18, Y - r.y - 16);
    }
    runner(c, r, X, Y);
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy -= 900 * dt;
      c.globalAlpha = Math.max(0, Math.min(1, p.life * 6));
      rect(c, p.x - camera, Y - p.y, p.size, p.size * 0.65, p.color);
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    c.restore();
    if (r.zone === 2) this.leaves(r.time, false);
    atmosphere(c, w, h, r, this.reduced);
    const fade = c.createLinearGradient(0, h * 0.81, 0, h);
    fade.addColorStop(0, '#1e121100');
    fade.addColorStop(1, '#0d090af0');
    rect(c, 0, h * 0.81, w, h * 0.19, fade);
  }
}
