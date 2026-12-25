// The menu backdrop: your monster on its manhole at a street corner, helping itself to passers-by.
import { TAU, clamp, wrap } from './util.js';
import { THEMES, ground, manhole } from './scene.js';
import { Rig, drawMonster, zombieSprite, stamp, glowSprite } from './art.js';
import { monsterById, jawsById } from './data.js';

export class Stage {
  constructor() { this.rig = new Rig(); this.m = { x: 760, y: 745, vx: 0, vy: 0, ang: -Math.PI / 2, r: 31, shownR: 31, size: 1, load: 0.3, snapT: 0, lungeT: 0, hurtT: 0, want: -Math.PI / 2 }; this.walkers = []; this.dots = []; this.next = 0.5; this.t = 0; }
  poke(x, y) { this.m.snapT = 0.25; this.m.load = 0; this.m.want = Math.atan2(y - this.cy, x - this.cx); this.look = 1.6; }
  draw(scene, save, dt, focus) {
    const { c, k, w, h } = scene, T = THEMES[save.arena], m = this.m; this.t += dt; this.cx = focus.x; this.cy = focus.y;
    m.spec = monsterById(save.monster); m.jaws = jawsById(save.teeth); m.color = save.color; m.gear = save.upgrades;
    m.load = Math.min(1, m.load + dt * 0.6); m.snapT -= dt; this.look = (this.look || 0) - dt;
    const s = focus.size / 235, X0 = m.x - focus.x / s, Y0 = m.y - focus.y / s, X1 = X0 + w / s, Y1 = Y0 + h / s;
    c.setTransform(k * s, 0, 0, k * s, (focus.x - m.x * s) * k, (focus.y - m.y * s) * k);
    ground(c, T, X0 - 5, Y0 - 5, X1 + 5, Y1 + 5, s, null); manhole(c, m.x, m.y, 74, T);
    this.next -= dt;
    if (this.next <= 0 && this.walkers.length < 7) {
      this.next = 0.9 + Math.random() * 1.4; const a = Math.random() * TAU, d = 330;
      this.walkers.push({ kind: Math.random() < 0.12 ? 'runner' : 'shambler', look: (Math.random() * 6) | 0, t: Math.random() * 9, x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d, ang: a + Math.PI + (Math.random() - 0.5) * 1.1, by: false, pull: 0 });
    }
    let prey = null, pd = 1e9;
    for (const z of this.walkers) {
      const dx = m.x - z.x, dy = m.y - z.y, d = Math.hypot(dx, dy); z.t += dt;
      if (z.by) { z.pull += dt; const v = Math.min(d, (220 + z.pull * 1500) * dt); z.x += dx / d * v; z.y += dy / d * v; z.ang += 8 * dt; if (d < 26) { z.gone = true; m.snapT = 0.2; m.load = 0; for (let i = 0; i < 9; i++) { const a = m.ang + (Math.random() - 0.5) * 2.4, q = 50 + Math.random() * 120; this.dots.push({ x: z.x, y: z.y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, s: 1.5 + Math.random() * 3 }); } } }
      else { z.x += Math.cos(z.ang) * 32 * dt; z.y += Math.sin(z.ang) * 32 * dt; if (d < pd) { pd = d; prey = z; } if (d > 420) z.gone = true; if (d < 112 && m.load > 0.7 && Math.abs(wrap(Math.atan2(-dy, -dx) - m.ang)) < 0.5) z.by = true; }
    }
    if (this.look <= 0) m.want = prey && pd < 190 ? Math.atan2(prey.y - m.y, prey.x - m.x) : -Math.PI / 2 + Math.sin(this.t * 0.5) * 0.35;
    m.ang += clamp(wrap(m.want - m.ang), -3.4 * dt, 3.4 * dt);
    this.walkers = this.walkers.filter(z => !z.gone);
    for (const d of this.dots) { d.t += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= 0.93; d.vy *= 0.93; } this.dots = this.dots.filter(d => d.t < 0.8);
    c.fillStyle = T.goo; for (const d of this.dots) { c.globalAlpha = 1 - d.t / 0.8; c.beginPath(); c.arc(d.x, d.y, d.s, 0, TAU); c.fill(); } c.globalAlpha = 1;
    for (const z of this.walkers) { if (z.by) { c.strokeStyle = '#8d1f3a'; c.lineWidth = 4; c.beginPath(); c.moveTo(m.x, m.y); c.lineTo(z.x, z.y); c.stroke(); } stamp(c, zombieSprite(z), z.x, z.y, z.ang); }
    if (T.night) { c.fillStyle = 'rgba(8,4,34,.3)'; c.fillRect(X0 - 5, Y0 - 5, X1 - X0 + 10, Y1 - Y0 + 10); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.4; stamp(c, glowSprite('#ffc46b'), m.x, m.y, 0, 2.2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    this.rig.update(m, dt, true); drawMonster(c, m, this.rig);
  }
}
