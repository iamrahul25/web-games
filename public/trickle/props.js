// Everything that is not sand, stone or marble: tools, traps, helpers and the glass jars. Drawn on a 2D canvas above the sand.
import { W, H, JAR_TOP, JAR_BOTTOM } from './engine.js';
import { hexOf } from './themes.js';

const TAU = Math.PI * 2, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

export class Props {
  constructor(canvas) { this.cv = canvas; this.g = canvas.getContext('2d'); this.cache = new Map(); this.k = 1; }
  resize(w, h, dpr) { const cw = Math.round(w * dpr), ch = Math.round(h * dpr); if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; this.k = cw / W; this.cache.clear(); } }
  // A picture drawn once at screen resolution, centred on 0,0.
  sprite(key, w, h, draw) {
    let s = this.cache.get(key);
    if (!s) { s = document.createElement('canvas'); const k = this.k * 1.25; s.width = Math.max(1, Math.ceil(w * k)); s.height = Math.max(1, Math.ceil(h * k)); const g = s.getContext('2d'); g.scale(k, k); g.translate(w / 2, h / 2); draw(g); s.w = w; s.h = h; this.cache.set(key, s); }
    return s;
  }
  put(s, x, y, a = 0, k = 1, alpha = 1) { const g = this.g; g.save(); g.translate(x, y); if (a) g.rotate(a); if (k !== 1) g.scale(k, k); g.globalAlpha = alpha; g.drawImage(s, -s.w / 2, -s.h / 2, s.w, s.h); g.restore(); }
  shade(g, b = 5, y = 3, c = 'rgba(20,8,10,.5)') { g.shadowColor = c; g.shadowBlur = b * this.k; g.shadowOffsetY = y * this.k; }
  noShade(g) { g.shadowColor = 'transparent'; }

  bar(kind, len) { // a horizontal bar whose left end is at -len/2
    return this.sprite(`${kind}${len | 0}`, len + 40, 44, g => {
      const x = -len / 2, L = len;
      if (kind === 'plank') {
        this.shade(g); const m = g.createLinearGradient(0, -6, 0, 6); m.addColorStop(0, '#dca567'); m.addColorStop(.5, '#b9793f'); m.addColorStop(1, '#7d4a22'); g.fillStyle = m; rr(g, x - 5, -5.5, L + 10, 11, 3.5); g.fill(); this.noShade(g);
        g.save(); g.clip(); g.strokeStyle = 'rgba(80,40,14,.45)'; g.lineWidth = .7; for (let i = 0; i < 5; i++) { g.beginPath(); for (let q = 0; q <= L + 10; q += 6) g.lineTo(x - 5 + q, -4 + i * 2 + Math.sin(q * .07 + i * 2) * .9); g.stroke(); } g.fillStyle = 'rgba(255,235,200,.5)'; g.fillRect(x - 5, -5.5, L + 10, 1.2); g.restore();
        for (const q of [x + 2, x + L - 2]) { g.fillStyle = '#4b4540'; g.beginPath(); g.arc(q, 0, 1.9, 0, TAU); g.fill(); g.fillStyle = '#c9c2ba'; g.beginPath(); g.arc(q - .5, -.6, .8, 0, TAU); g.fill(); }
      } else {
        const C = { gate: ['#ffe39a', '#d9a02c', '#8a5a10'], pin: ['#ffffff', '#b8c3cc', '#66737f'], slider: ['#ffe08a', '#f2b52a', '#a56f0c'] }[kind];
        this.shade(g); const m = g.createLinearGradient(0, -5, 0, 5); m.addColorStop(0, C[1]); m.addColorStop(.3, C[0]); m.addColorStop(.6, C[1]); m.addColorStop(1, C[2]); g.fillStyle = m; rr(g, x - 5, -5, L + 10, 10, 5); g.fill(); this.noShade(g);
        if (kind === 'slider') { g.save(); rr(g, x - 5, -5, L + 10, 10, 5); g.clip(); g.fillStyle = 'rgba(40,24,10,.82)'; for (let q = x - 10; q < x + L + 12; q += 13) { g.beginPath(); g.moveTo(q, 5); g.lineTo(q + 6, 5); g.lineTo(q + 12, -5); g.lineTo(q + 6, -5); g.fill(); } g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - 5, -4, L + 10, 1.6); g.restore(); }
        if (kind === 'gate') { g.fillStyle = 'rgba(90,50,0,.35)'; for (let q = x + 6; q < x + L; q += 9) g.fillRect(q, -5, 1.4, 10); }
      }
    });
  }

  draw(sim, t, o = {}) {
    const g = this.g, k = this.k; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height); g.setTransform(k, 0, 0, k, (o.shake?.[0] || 0) * k, (o.shake?.[1] || 0) * k);
    for (const p of sim.props) this['p_' + p.t]?.(p, t, sim);
    this.jars(sim, t, o.lite);
    if (o.symbols) { for (const j of sim.jars) this.shape(j.c, j.x, JAR_TOP + 24, 11); for (const p of sim.props) if (p.t === 'dye') this.shape(p.c, p.x, p.y - 29, 8); }
    if (o.hint) this.hint(o.hint, t);
    for (const b of sim.balls || []) if (b.state === 'wrong') { g.strokeStyle = '#ff3b30'; g.lineWidth = 2.6; g.beginPath(); g.arc(b.x, b.y, b.r + 3.5, 0, TAU); g.stroke(); }
    for (const m of o.marks || []) this.cross(m.x, m.y, m.r, t - m.t);
    for (const f of o.floats || []) { g.globalAlpha = Math.min(1, f.life * 2.2); g.font = `400 ${f.s || 15}px Caprasimo, serif`; g.textAlign = 'center'; g.lineWidth = 3.4; g.lineJoin = 'round'; g.strokeStyle = 'rgba(20,10,20,.5)'; g.strokeText(f.text, f.x, f.y); g.fillStyle = f.c; g.fillText(f.text, f.x, f.y); g.globalAlpha = 1; }
  }

  // A red cross: this marble went to the wrong place.
  cross(x, y, r, age) {
    const k = calm ? 1 : age < .32 ? 1 + 1.4 * (1 - age / .32) ** 2 : 1;
    this.put(this.sprite('cross' + r, r * 3, r * 3, g => { this.shade(g, 5, 2); g.fillStyle = '#d6202a'; g.strokeStyle = '#fff'; g.lineWidth = r * .16; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke(); this.noShade(g); g.lineCap = 'round'; g.lineWidth = r * .3; const q = r * .4; g.beginPath(); g.moveTo(-q, -q); g.lineTo(q, q); g.moveTo(q, -q); g.lineTo(-q, q); g.stroke(); }), x, y, 0, k, Math.min(1, age * 9));
  }

  // The same shapes the marbles carry when colours alone are not enough.
  shape(c, x, y, r) {
    this.put(this.sprite(`shape${c}${r}`, r * 3, r * 3, g => {
      this.shade(g, 2, 1); g.fillStyle = g.strokeStyle = '#fff'; g.beginPath();
      if (c === 0) g.arc(0, 0, r * .8, 0, TAU); else if (c === 1) g.rect(-r * .75, -r * .75, r * 1.5, r * 1.5); else if (c === 2) { g.moveTo(0, r * .85); g.lineTo(r, -r * .7); g.lineTo(-r, -r * .7); } else if (c === 3) { g.rect(-r * .28, -r, r * .56, r * 2); g.rect(-r, -r * .28, r * 2, r * .56); } else if (c === 4) { g.moveTo(0, -r); g.lineTo(r, 0); g.lineTo(0, r); g.lineTo(-r, 0); }
      if (c === 5) { g.lineWidth = r * .5; g.arc(0, 0, r * .72, 0, TAU); g.stroke(); } else g.fill();
    }), x, y);
  }
  line(kind, p, cut = 1) {
    const g = this.g, dx = p.x2 - p.x1, dy = p.y2 - p.y1, l = Math.hypot(dx, dy), s = this.bar(kind, l);
    g.save(); g.translate(p.x1, p.y1); g.rotate(Math.atan2(dy, dx));
    if (cut < 1) { g.beginPath(); g.rect(-24, -24, 24 + l * cut + 6, 48); g.clip(); g.translate(-l * (1 - cut), 0); }
    g.drawImage(s, l / 2 - s.w / 2, -s.h / 2, s.w, s.h); g.restore(); return l;
  }
  p_plank(p) { this.line('plank', p); }
  p_gate(p, t) {
    if (p.open > .97) return; const cut = 1 - p.open * .96; this.line('gate', p, cut);
    if (p.open < .2) this.put(this.sprite('lock', 34, 34, g => { this.shade(g); g.strokeStyle = '#8a5a10'; g.lineWidth = 2.6; g.beginPath(); g.arc(0, -3.5, 4.2, Math.PI, 0); g.stroke(); const m = g.createLinearGradient(0, -5, 0, 9); m.addColorStop(0, '#ffe9a8'); m.addColorStop(1, '#d1931f'); g.fillStyle = m; rr(g, -8, -4, 16, 13, 3.5); g.fill(); this.noShade(g); g.fillStyle = '#5a3606'; g.beginPath(); g.arc(0, 1.4, 2, 0, TAU); g.fill(); g.fillRect(-.9, 1.5, 1.8, 4.4); }), (p.x1 + p.x2) / 2, p.y1);
  }
  p_slider(p) { this.line('slider', p, 1 - p.open * .96); }
  p_pin(p, t) {
    const g = this.g; if (!p.on && p.open > .985) return; const dx = p.x2 - p.x1, l = Math.hypot(dx, p.y2 - p.y1), slide = p.open * 60;
    g.save(); g.globalAlpha = 1 - Math.max(0, p.open - .5) * 2; g.translate(slide, 0); this.line('pin', p);
    const x = p.x2 + 21, y = p.y2, pulse = p.on ? .5 + .5 * Math.sin(t * 3.4) : 0;
    g.strokeStyle = `rgba(255,255,255,${.55 * pulse})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 13 + pulse * 4, 0, TAU); g.stroke();
    this.put(this.sprite('ring', 44, 44, g => { this.shade(g); g.fillStyle = '#9aa7b1'; g.fillRect(-20, -3, 13, 6); g.strokeStyle = '#c2342f'; g.lineWidth = 5.5; g.beginPath(); g.arc(0, 0, 8.4, 0, TAU); g.stroke(); this.noShade(g); g.strokeStyle = '#ff7d6b'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 9, 3.5, 5.6); g.stroke(); }), x, y); g.restore();
  }
  p_belt(p, t) {
    const g = this.g, l = Math.hypot(p.x2 - p.x1, p.y2 - p.y1), off = (t * p.v) % 14;
    g.save(); g.translate(p.x1, p.y1); g.rotate(Math.atan2(p.y2 - p.y1, p.x2 - p.x1));
    const s = this.sprite('belt' + (l | 0), l + 50, 50, g => { this.shade(g); g.fillStyle = '#2c2a33'; rr(g, -l / 2 - 8, -8, l + 16, 16, 8); g.fill(); this.noShade(g); g.strokeStyle = '#4b4856'; g.lineWidth = 1.5; rr(g, -l / 2 - 7, -7, l + 14, 14, 7); g.stroke(); }); g.drawImage(s, l / 2 - s.w / 2, -s.h / 2, s.w, s.h);
    rr(g, -7, -7.5, l + 14, 4.5, 2); g.save(); g.clip(); g.fillStyle = '#f2b52a'; for (let q = -20 + off; q < l + 20; q += 14) { const d = p.v > 0 ? 1 : -1; g.beginPath(); g.moveTo(q, -7.5); g.lineTo(q + 4, -7.5); g.lineTo(q + 4 + d * 3, -5.2); g.lineTo(q + 4, -3); g.lineTo(q, -3); g.lineTo(q + d * 3, -5.2); g.fill(); } g.restore();
    for (let q = 0; q <= l + 1; q += l / Math.max(2, Math.round(l / 34))) { g.fillStyle = '#8d8a98'; g.beginPath(); g.arc(q, 1.5, 4, 0, TAU); g.fill(); g.strokeStyle = '#2c2a33'; g.lineWidth = 1.3; const a = t * p.v / 5; g.beginPath(); g.moveTo(q - Math.cos(a) * 3.4, 1.5 - Math.sin(a) * 3.4); g.lineTo(q + Math.cos(a) * 3.4, 1.5 + Math.sin(a) * 3.4); g.stroke(); }
    g.restore();
  }
  p_fan(p, t, sim) {
    const g = this.g, c = Math.cos(p.a), s = Math.sin(p.a);
    g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { // air stops at the first sand it meets
      const v = (i / 6 - .5) * (p.w - 6); let len = 12; while (len < p.len && sim.at(p.x + c * len - s * v, p.y + s * len + c * v) <= 0) len += 6;
      const q = ((t * 150 + i * 71) % (p.len + 40)), a = Math.min(q, len), b = Math.max(10, Math.min(q - 24, len)); if (a > b + 1) { g.strokeStyle = `rgba(255,255,255,${.5 * (1 - a / (p.len * 1.15))})`; g.lineWidth = 1.7; g.beginPath(); g.moveTo(b, v); g.lineTo(a, v); g.stroke(); }
    }
    const h = p.w / 2 + 3; g.drawImage(this.sprite('fan', 40, 60, g => { this.shade(g); const m = g.createLinearGradient(-8, 0, 8, 0); m.addColorStop(0, '#2e6f86'); m.addColorStop(.5, '#7fd0e2'); m.addColorStop(1, '#3a8aa2'); g.fillStyle = m; rr(g, -7, -h, 12, h * 2, 5); g.fill(); this.noShade(g); g.fillStyle = 'rgba(8,40,54,.75)'; rr(g, -1, -h + 4, 7, h * 2 - 8, 3); g.fill(); }), -20, -30, 40, 60);
    g.fillStyle = '#e8fbff'; for (let i = 0; i < 3; i++) { const y = Math.sin(t * 16 + i * TAU / 3) * (h - 5); g.globalAlpha = .55 + .4 * Math.cos(t * 16 + i * TAU / 3); rr(g, 1, Math.min(0, y), 3, Math.abs(y), 1.5); g.fill(); } g.globalAlpha = 1; g.restore();
  }
  p_spin(p) {
    const s = this.sprite(`spin${p.arms}${p.len}`, p.len * 2 + 24, p.len * 2 + 24, g => { this.shade(g, 4, 2); for (let i = 0; i < p.arms; i++) { g.save(); g.rotate(i / p.arms * TAU); const m = g.createLinearGradient(0, -4, 0, 4); m.addColorStop(0, '#ffd9a0'); m.addColorStop(1, '#b5652a'); g.fillStyle = m; rr(g, 0, -4, p.len + 4, 8, 4); g.fill(); g.restore(); } this.noShade(g); g.fillStyle = '#7a3d18'; g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill(); g.fillStyle = '#ffe7c2'; g.beginPath(); g.arc(-1.4, -1.6, 2.6, 0, TAU); g.fill(); });
    this.put(s, p.x, p.y, p.a);
  }
  p_bumper(p) {
    const s = this.sprite('bump' + p.r, p.r * 2 + 24, p.r * 2 + 24, g => { const r = p.r; this.shade(g); const m = g.createRadialGradient(-r * .35, -r * .45, 1, 0, 0, r * 1.05); m.addColorStop(0, '#ffd3e4'); m.addColorStop(.35, '#ff7fae'); m.addColorStop(1, '#b52a68'); g.fillStyle = m; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); this.noShade(g); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = Math.max(1.2, r * .15); g.beginPath(); g.arc(0, 0, r * .56, 0, TAU); g.stroke(); });
    this.put(s, p.x, p.y, 0, 1 + Math.max(0, p.hit) * .9);
  }
  p_urchin(p, t) {
    if (!p.on) return; const s = this.sprite('urchin' + p.r, p.r * 2 + 30, p.r * 2 + 30, g => {
      const r = p.r; this.shade(g, 4, 2); g.fillStyle = '#2a1238'; g.beginPath(); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, q = i % 2 ? r * .62 : r + 3 + (i % 4 ? 2 : 0); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); this.noShade(g);
      const m = g.createRadialGradient(-3, -4, 1, 0, 0, r * .75); m.addColorStop(0, '#a45fd0'); m.addColorStop(1, '#3d1a55'); g.fillStyle = m; g.beginPath(); g.arc(0, 0, r * .66, 0, TAU); g.fill(); g.strokeStyle = 'rgba(214,150,255,.8)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2; g.beginPath(); g.moveTo(Math.cos(a) * r * .4, Math.sin(a) * r * .4); g.lineTo(Math.cos(a) * (r + 2), Math.sin(a) * (r + 2)); g.stroke(); }
    });
    this.put(s, p.x, p.y, Math.sin(t * 1.3 + p.x) * .12, 1 + Math.sin(t * 2.2 + p.y) * .025 + Math.max(0, p.hit) * .5);
  }
  p_key(p, t) {
    if (!p.on) return; const y = p.y + Math.sin(t * 2.2) * 1.6, a = .35 + .15 * Math.sin(t * 3);
    this.put(this.sprite('kglow', 70, 70, g => { const m = g.createRadialGradient(0, 0, 2, 0, 0, 32); m.addColorStop(0, 'rgba(255,220,110,.9)'); m.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = m; g.fillRect(-35, -35, 70, 70); }), p.x, p.y, 0, 1, a);
    this.put(this.sprite('key', 44, 44, g => { this.shade(g, 3, 2); g.rotate(-.75); const m = g.createLinearGradient(0, -8, 0, 8); m.addColorStop(0, '#fff0b5'); m.addColorStop(.5, '#f5bf38'); m.addColorStop(1, '#a96a08'); g.strokeStyle = m; g.fillStyle = m; g.lineWidth = 3.6; g.beginPath(); g.arc(-7, 0, 5, 0, TAU); g.stroke(); g.fillRect(-2, -1.8, 15, 3.6); g.fillRect(7, 0, 2.8, 6); g.fillRect(11, 0, 2.6, 5); }), p.x, y);
  }
  p_dye(p, t) {
    const c = hexOf(p.c), g = this.g; this.put(this.sprite('dye' + p.c, 60, 60, g => { const m = g.createRadialGradient(0, 0, 4, 0, 0, 22); m.addColorStop(0, c + 'aa'); m.addColorStop(.7, c + '55'); m.addColorStop(1, c + '00'); g.fillStyle = m; g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.fill(); }), p.x, p.y, 0, 1 + .05 * Math.sin(t * 2.4) + Math.max(0, p.hit) * .7);
    this.put(this.sprite('dyer' + p.c, 60, 60, g => { this.shade(g, 3, 2); g.fillStyle = c; g.beginPath(); for (let q = 0; q <= 90; q++) { const a = q / 90 * TAU, r = 18 + Math.sin(a * 6) * 1.7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.moveTo(11.5, 0); g.arc(0, 0, 11.5, 0, TAU, true); g.fill('evenodd'); this.noShade(g); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 15, 3.5, 4.7); g.stroke(); g.beginPath(); g.arc(0, 0, 15, 5, 5.15); g.stroke(); }), p.x, p.y, t * .6);
    this.put(this.sprite('drop' + p.c, 30, 30, g => { this.shade(g, 2, 1); g.fillStyle = mix(c, '#ffffff', .25); g.beginPath(); g.moveTo(0, -9); g.bezierCurveTo(3, -4, 6, -1, 6, 2.5); g.arc(0, 2.5, 6, 0, Math.PI); g.bezierCurveTo(-6, -1, -3, -4, 0, -9); g.fill(); this.noShade(g); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-2.4, 2, 1.2, 2.2, .3, 0, TAU); g.fill(); }), p.x, p.y + Math.sin(t * 2.6) * 1.2);
  }
  p_twin(p, t) {
    this.put(this.sprite('twin', 60, 60, g => { this.shade(g, 4, 2); g.lineWidth = 4; const m = g.createLinearGradient(-16, -16, 16, 16); m.addColorStop(0, '#d8fff0'); m.addColorStop(.5, '#3fdca4'); m.addColorStop(1, '#0f8f6a'); g.strokeStyle = m; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.stroke(); this.noShade(g); g.fillStyle = 'rgba(80,240,185,.2)'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); }), p.x, p.y, 0, 1 + Math.max(0, p.hit) * .7);
    this.put(this.sprite('x2', 40, 40, g => { g.font = '400 15px Caprasimo, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3; g.strokeStyle = 'rgba(4,50,40,.7)'; g.strokeText('×2', 0, .5); g.fillStyle = '#eafff7'; g.fillText('×2', 0, .5); }), p.x, p.y, Math.sin(t * 2) * .1);
  }
  p_portal(p, t) {
    const swirl = (key, a, b) => this.sprite(key, 56, 56, g => { const m = g.createRadialGradient(0, 0, 2, 0, 0, 19); m.addColorStop(0, '#12061f'); m.addColorStop(.55, b); m.addColorStop(1, a); g.fillStyle = m; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { g.beginPath(); for (let q = 0; q < 26; q++) { const r = 16 - q * .55, h = i * TAU / 3 + q * .13; g.lineTo(Math.cos(h) * r, Math.sin(h) * r); } g.stroke(); } g.strokeStyle = a; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.stroke(); });
    const k = 1 + .04 * Math.sin(t * 3) + Math.max(0, p.hit) * .7; this.put(swirl('pa', '#ff9ff3', '#8b2fd6'), p.x, p.y, -t * 2.6, k); this.put(swirl('pb', '#8ff5ff', '#1f7fd1'), p.x2, p.y2, t * 2.6, k);
    const tag = (s, x, y) => this.put(this.sprite('ptag' + s, 40, 20, g => { g.fillStyle = 'rgba(15,6,30,.72)'; rr(g, -14, -7, 28, 14, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 9px Figtree, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, .5); }), x, y); tag('IN', p.x, p.y - 24); tag('OUT', p.x2, p.y2 - 21);
  }
  p_tnt(p, t) {
    if (!p.on) return; const lit = p.fuse > 0, j = lit ? Math.sin(t * 70) * 1.3 : 0;
    this.put(this.sprite('tnt', 50, 50, g => { this.shade(g); for (const x of [-8, 0, 8]) { const m = g.createLinearGradient(x - 4, 0, x + 4, 0); m.addColorStop(0, '#a31f1f'); m.addColorStop(.35, '#ff6a55'); m.addColorStop(1, '#9c1b1b'); g.fillStyle = m; rr(g, x - 4, -9, 8, 20, 2.4); g.fill(); } this.noShade(g); g.fillStyle = '#ffe9c9'; g.fillRect(-12.4, -3, 24.8, 8); g.fillStyle = '#4a1210'; g.font = '800 7px Figtree, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BOOM', 0, 1.4); g.strokeStyle = '#e9d6b0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(1, -15, 7, -16); g.stroke(); }), p.x + j, p.y, 0, lit ? 1.05 + .08 * Math.sin(t * 40) : 1);
    if (lit) { const g = this.g; g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(p.x + 7, p.y - 16, 2.5 + Math.random() * 3, 0, TAU); g.fill(); }
  }

  jars(sim, t, lite) {
    const g = this.g, T = JAR_TOP, B = JAR_BOTTOM;
    for (const j of sim.jars) {
      const w = j.w, c = hexOf(j.c), want = sim.level.home ? 999 : sim.status === 'lost' ? Math.max(j.got, j.need) : sim.wants(j), full = j.got > 0 && j.got >= want && !j.cross;
      this.put(this.sprite(`jar${w | 0}${j.c}`, w + 30, 110, g => {
        const h = B - T, x = w / 2, y0 = -h / 2, y1 = h / 2, path = () => { g.beginPath(); g.moveTo(-x, y0); g.lineTo(-x + 4.4, y1 - 9); g.quadraticCurveTo(-x + 5, y1, -x + 14, y1); g.lineTo(x - 14, y1); g.quadraticCurveTo(x - 5, y1, x - 4.4, y1 - 9); g.lineTo(x, y0); };
        path(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.6; g.stroke(); path(); g.strokeStyle = mix(c, '#ffffff', .35) + '88'; g.lineWidth = 1; g.stroke();
        const m = g.createLinearGradient(-x, 0, x, 0); m.addColorStop(0, 'rgba(255,255,255,.34)'); m.addColorStop(.09, 'rgba(255,255,255,.05)'); m.addColorStop(.16, 'rgba(255,255,255,.30)'); m.addColorStop(.21, 'rgba(255,255,255,.02)'); m.addColorStop(.86, 'rgba(255,255,255,0)'); m.addColorStop(1, 'rgba(255,255,255,.25)'); path(); g.fillStyle = m; g.fill();
        this.shade(g, 3, 2); const r = g.createLinearGradient(0, y0 - 6, 0, y0 + 4); r.addColorStop(0, mix(c, '#ffffff', .6)); r.addColorStop(.35, c); r.addColorStop(1, mix(c, '#000000', .35)); g.fillStyle = r; // the coloured rim, open in the middle
        rr(g, -x - 4, y0 - 4, w + 8, 9, 4.5); g.fill(); this.noShade(g); g.fillStyle = 'rgba(255,255,255,.45)'; rr(g, -x, y0 - 2.6, w * .62, 1.8, .9); g.fill();
      }), j.x, (T + B) / 2, 0, 1 + Math.max(0, j.pulse) * .035);
      if (full) { g.strokeStyle = mix(c, '#ffffff', .5); g.globalAlpha = lite ? .55 : .45 + .25 * Math.sin(t * 3); g.lineWidth = 3; rr(g, j.x - w / 2 - 3, T - 3, w + 6, B - T + 5, 12); g.stroke(); g.globalAlpha = 1; }
      if (j.pulse > 0) { g.globalAlpha = Math.min(1, j.pulse) * .2; g.fillStyle = mix(c, '#ffffff', .4); rr(g, j.x - w / 2 + 4, T + 4, w - 8, B - T - 6, 9); g.fill(); g.globalAlpha = 1; }
      if (j.cross) { g.fillStyle = 'rgba(214,32,42,.30)'; g.strokeStyle = '#ff3b30'; g.lineWidth = 3; rr(g, j.x - w / 2 - 3, T - 3, w + 6, B - T + 5, 12); g.fill(); g.stroke(); }
      if (sim.level.home) continue;
      const s = full ? `${j.got}` : `${j.got}/${want}`, pw = (full ? 30 : 24) + s.length * 5, y = B - 9 - Math.max(0, j.pulse) * 5;
      this.put(this.sprite(`tag${s}${full}${j.c}`, 84, 34, g => { this.shade(g, 3, 1.5); g.fillStyle = full ? c : 'rgba(18,10,22,.80)'; rr(g, -pw / 2, -10, pw, 20, 10); g.fill(); this.noShade(g); g.fillStyle = '#fff'; g.font = '800 13px Figtree, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, full ? 7 : 0, 1); if (full) { g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-pw / 2 + 8, 0); g.lineTo(-pw / 2 + 11.5, 3.6); g.lineTo(-pw / 2 + 17, -4); g.stroke(); } }), j.x, y, 0, 1 + Math.max(0, j.pulse) * .16);
    }
  }

  hint(h, t) {
    const g = this.g; g.save(); g.lineCap = g.lineJoin = 'round';
    for (const m of h.moves) {
      if (Array.isArray(m)) {
        g.beginPath(); for (let i = 0; i < m.length; i += 2) g.lineTo(m[i], m[i + 1]); g.strokeStyle = 'rgba(255,255,255,.20)'; g.lineWidth = 32; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.setLineDash([2, 11]); g.lineDashOffset = -t * 30; g.stroke(); g.setLineDash([]);
        const segs = []; let L = 0; for (let i = 0; i + 3 < m.length; i += 2) { const l = Math.hypot(m[i + 2] - m[i], m[i + 3] - m[i + 1]); segs.push([i, l]); L += l; }
        let q = (t * 170) % (L + 60); for (const [i, l] of segs) { if (q <= l && l) { const x = m[i] + (m[i + 2] - m[i]) * q / l, y = m[i + 1] + (m[i + 3] - m[i + 1]) * q / l; g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill(); break; } q -= l; }
      } else if (m.pin !== undefined && h.sim.props[m.pin]) { const p = h.sim.props[m.pin]; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(p.x2 + 21, p.y2, 17 + Math.sin(t * 5) * 4, 0, TAU); g.stroke(); }
    }
    g.restore();
  }
}

// The dunes behind the frame.
export function backdrop(cv, th, scale = 1) {
  const w = cv.width = Math.max(320, Math.min(1920, innerWidth) * scale | 0), h = cv.height = Math.max(400, Math.min(1400, innerHeight) * scale | 0), g = cv.getContext('2d');
  const s = g.createLinearGradient(0, 0, 0, h * .8); s.addColorStop(0, th.sky[0]); s.addColorStop(1, th.sky[1]); g.fillStyle = s; g.fillRect(0, 0, w, h);
  const sx = w * .8, sy = h * .2, R = Math.min(w, h) * .075, sun = g.createRadialGradient(sx, sy, 0, sx, sy, R * 7); sun.addColorStop(0, th.dark ? 'rgba(255,245,230,.45)' : 'rgba(255,250,225,.9)'); sun.addColorStop(1, 'rgba(255,250,225,0)'); g.fillStyle = sun; g.fillRect(0, 0, w, h);
  g.fillStyle = th.id === 'ember' ? '#ffb27a' : '#fffaf0'; g.globalAlpha = .92; g.beginPath(); g.arc(sx, sy, R, 0, TAU); g.fill(); g.globalAlpha = 1;
  if (th.id === 'moon') { g.fillStyle = '#fff'; for (let i = 0; i < 130; i++) { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 47.3) * 24634.6; g.globalAlpha = .25 + (i % 5) * .13; g.beginPath(); g.arc((a - Math.floor(a)) * w, (b - Math.floor(b)) * h * .55, .6 + (i % 3) * .5, 0, TAU); g.fill(); } g.globalAlpha = 1; }
  th.dunes.forEach((c, i) => {
    const y0 = h * (.46 + i * .17), amp = h * (.055 + i * .012), f = q => y0 + Math.sin(q / w * (3.2 + i) + i * 2.1) * amp + Math.sin(q / w * (7.3 - i) + i * 4) * amp * .32;
    g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, f(x)); g.lineTo(w, h); const m = g.createLinearGradient(0, y0 - amp, 0, h); m.addColorStop(0, mix(c, '#ffffff', th.dark ? .1 : .22)); m.addColorStop(.45, c); m.addColorStop(1, mix(c, '#000000', .16)); g.fillStyle = m; g.fill();
    g.save(); g.clip(); g.strokeStyle = mix(c, '#000000', .3); g.globalAlpha = .14; g.lineWidth = 1.2; for (let q = 1; q < 15; q++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, f(x) + q * q * h * .0022 + q * 6 + Math.sin(x * .018 + q * 1.3 + i) * 3); g.stroke(); } g.restore();
  });
  // Paper grain from one small tile, which is far quicker than touching every pixel.
  const n = document.createElement('canvas'); n.width = n.height = 160; const q = n.getContext('2d'), d = q.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() < .5 ? 0 : 255; d.data[i + 3] = Math.random() * (scale < 1 ? 8 : 13); } q.putImageData(d, 0, 0); g.fillStyle = g.createPattern(n, 'repeat'); g.fillRect(0, 0, w, h);
}
