// Air hockey rules and physics. x runs goal to goal, y across. Team 0 defends the -x end, team 1 the +x end.
export const T = { L: 2.4, W: 1.26, goal: .235, puck: .066, mallet: .1, corner: .2 };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, STEP = 1 / 480;
export const LEVELS = { easy: { v: 1.5, look: .3, slop: .13, hit: .55 }, medium: { v: 2.7, look: .16, slop: .06, hit: .8 }, hard: { v: 4.6, look: .06, slop: .02, hit: 1 } };

export class Hockey {
  constructor({ mallets, pucks = 1, to = 7, rand = Math.random }) {
    this.rand = rand; this.to = to; this.count = pucks; this.score = [0, 0]; this.events = []; this.over = false; this.acc = 0; this.t = 0;
    const per = [0, 0]; for (const m of mallets) per[m.team]++;
    const n = [0, 0]; this.mallets = mallets.map(m => { const k = n[m.team]++, s = m.team ? 1 : -1, y = per[m.team] > 1 ? (k ? -.3 : .3) : 0; return { team: m.team, level: m.level || null, x: s * .82, y, vx: 0, vy: 0, tx: s * .82, ty: y, home: y, think: 0, aimY: 0 }; });
    this.pucks = []; this.serve(-1);
  }
  serve(to) { this.pucks = Array.from({ length: this.count }, (_, i) => ({ x: to < 0 ? 0 : (to ? .28 : -.28), y: (i - (this.count - 1) / 2) * .3, vx: 0, vy: 0, slow: 0, spin: 0 })); this.wait = 1; }
  /** Where a player wants the mallet, in table coordinates. */
  aim(i, x, y) { const m = this.mallets[i], s = m.team ? 1 : -1, r = T.mallet; m.tx = s < 0 ? clamp(x, -T.L / 2 + r, -r * .55) : clamp(x, r * .55, T.L / 2 - r); m.ty = clamp(y, -T.W / 2 + r, T.W / 2 - r); }
  step(dt) { this.acc = Math.min(this.acc + dt, .1); while (this.acc >= STEP) { this.acc -= STEP; this.tick(); } const e = this.events; this.events = []; return e; }
  tick() {
    if (this.over) return; this.t += STEP; if (this.wait > 0) this.wait -= STEP;
    for (const m of this.mallets) {
      if (m.level) this.bot(m); const max = m.level ? LEVELS[m.level].v : 9; let vx = (m.tx - m.x) * 34, vy = (m.ty - m.y) * 34; const v = Math.hypot(vx, vy); if (v > max) { vx *= max / v; vy *= max / v; }
      const a = 1 - Math.exp(-STEP * 90); m.vx += (vx - m.vx) * a; m.vy += (vy - m.vy) * a; m.x += m.vx * STEP; m.y += m.vy * STEP;
    }
    for (let i = 0; i < this.mallets.length; i++) for (let j = i + 1; j < this.mallets.length; j++) { const a = this.mallets[i], b = this.mallets[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, o = 2 * T.mallet - d; if (o > 0) { a.x -= dx / d * o / 2; a.y -= dy / d * o / 2; b.x += dx / d * o / 2; b.y += dy / d * o / 2; } }
    if (this.wait <= 0) for (const p of this.pucks) { this.move(p); if (this.goal(p)) return; }
    for (let i = 0; i < this.pucks.length; i++) for (let j = i + 1; j < this.pucks.length; j++) this.bump(this.pucks[i], this.pucks[j]);
  }
  hit(p, nx, ny, e, kind) { const v = p.vx * nx + p.vy * ny; if (v < 0) { p.vx -= (1 + e) * v * nx; p.vy -= (1 + e) * v * ny; p.spin += (p.vx * -ny + p.vy * nx) * 1.5 - p.spin * .4; if (v < -.12) this.events.push({ k: kind, x: p.x, y: p.y, v: -v }); } }
  walls(p) {
    const r = T.puck, ex = T.L / 2, ey = T.W / 2, c = T.corner, sx = Math.sign(p.x) || 1, sy = Math.sign(p.y) || 1, ax = Math.abs(p.x), ay = Math.abs(p.y);
    if (ay < T.goal && ax > ex - r) { if (ax > ex) { const lim = T.goal - r; if (ay > lim) { p.y = sy * lim; this.hit(p, 0, -sy, .5, 'rail'); } return; } const dx = ex - ax, dy = T.goal - ay, d = Math.hypot(dx, dy); if (d < r) { const nx = -sx * dx / d, ny = -sy * dy / d; p.x += nx * (r - d); p.y += ny * (r - d); this.hit(p, nx, ny, .85, 'rail'); } return; }
    if (ax > ex - c && ay > ey - c) { const dx = ax - (ex - c), dy = ay - (ey - c), d = Math.hypot(dx, dy), lim = c - r; if (d > lim) { const nx = -sx * dx / d, ny = -sy * dy / d; p.x += nx * (d - lim); p.y += ny * (d - lim); this.hit(p, nx, ny, .9, 'rail'); } return; }
    if (ay > ey - r) { p.y = sy * (ey - r); this.hit(p, 0, -sy, .92, 'rail'); } if (ax > ex - r) { p.x = sx * (ex - r); this.hit(p, -sx, 0, .92, 'rail'); }
  }
  move(p) {
    p.x += p.vx * STEP; p.y += p.vy * STEP; const f = Math.exp(-STEP * .16); p.vx *= f; p.vy *= f; p.spin *= Math.exp(-STEP * .8);
    for (const m of this.mallets) {
      const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1e-6, r = T.puck + T.mallet; if (d >= r) continue; const nx = dx / d, ny = dy / d; p.x = m.x + nx * r; p.y = m.y + ny * r;
      const rel = (p.vx - m.vx) * nx + (p.vy - m.vy) * ny; if (rel < 0) { p.vx -= 1.82 * rel * nx; p.vy -= 1.82 * rel * ny; p.spin += (m.vx * -ny + m.vy * nx) * 4; if (rel < -.15) this.events.push({ k: 'hit', x: p.x - nx * T.puck, y: p.y - ny * T.puck, v: -rel, m: this.mallets.indexOf(m) }); }
    }
    this.walls(p);
    for (const m of this.mallets) { const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1e-6, o = T.puck + T.mallet - d; if (o > 0) { m.x -= dx / d * o; m.y -= dy / d * o; } } // pinned against a rail: the mallet gives way, never the wall
    const v = Math.hypot(p.vx, p.vy); if (v > 6.5) { p.vx *= 6.5 / v; p.vy *= 6.5 / v; }
    if (v < .06) { p.slow += STEP; if (p.slow > 4) { p.slow = 0; const a = this.rand() * 6.28; p.vx = Math.cos(a) * .5 - p.x * .3; p.vy = Math.sin(a) * .5 - p.y * .5; } } else p.slow = 0;
  }
  bump(a, b) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, o = 2 * T.puck - d; if (o <= 0) return; const nx = dx / d, ny = dy / d; a.x -= nx * o / 2; a.y -= ny * o / 2; b.x += nx * o / 2; b.y += ny * o / 2; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += .95 * v * nx; a.vy += .95 * v * ny; b.vx -= .95 * v * nx; b.vy -= .95 * v * ny; this.events.push({ k: 'rail', x: a.x, y: a.y, v: -v }); } }
  goal(p) {
    if (Math.abs(p.x) < T.L / 2 + T.puck * .8) return false; const team = p.x > 0 ? 0 : 1; this.score[team]++; this.events.push({ k: 'goal', team, x: p.x, y: p.y });
    if (this.score[team] >= this.to) { this.over = true; this.events.push({ k: 'over', team }); return true; }
    if (this.pucks.length > 1) { this.pucks.splice(this.pucks.indexOf(p), 1); return true; } this.serve(1 - team); return true;
  }
  bot(m) {
    m.think -= STEP; if (m.think > 0) return; const L = LEVELS[m.level]; m.think = L.look * (.5 + this.rand()) * .5; const s = m.team ? 1 : -1, slop = () => (this.rand() - .5) * 2 * L.slop;
    const threat = p => p.x * s * 2 + p.vx * s; const p = [...this.pucks].sort((a, b) => threat(b) - threat(a))[0]; if (!p || this.wait > 0) return this.put(m, s * .88, m.home);
    const mate = this.mallets.some(o => o !== m && o.team === m.team && Math.hypot(o.x - p.x, o.y - p.y) < Math.hypot(m.x - p.x, m.y - p.y)), depth = p.x * s;
    if (!mate && depth > .02 && Math.abs(p.vx) < 1.1 + L.hit) { // attack: line up behind the puck, then drive through it towards the goal
      const lead = .05, px = p.x + p.vx * lead, py = p.y + p.vy * lead, behind = (m.x - px) * s > T.mallet * .6;
      if (!behind) return this.put(m, px + s * .26, py + (Math.abs(m.y - py) < .16 && (m.x - px) * s < 0 ? (py > 0 ? -.26 : .26) : 0));
      const gy = m.aimY || (m.aimY = (this.rand() - .5) * T.goal * 1.7), dx = -s * T.L / 2 - px, dy = gy - py, d = Math.hypot(dx, dy); m.aimY = this.rand() < .1 ? 0 : m.aimY; const over = .05 + .18 * L.hit; return this.put(m, px + dx / d * over + slop() * .3, py + dy / d * over + slop());
    }
    const eta = p.vx * s > .1 ? clamp((s * .9 - p.x) / p.vx, 0, 1.2) : 0; let y = p.y + p.vy * eta * (L.look < .2 ? 1 : .5); const lim = T.W / 2 - T.puck; if (L.look < .2) { if (y > lim) y = 2 * lim - y; if (y < -lim) y = -2 * lim - y; }
    this.put(m, s * (.92 + (mate ? -.2 : 0)), clamp(y, -T.goal - .08, T.goal + .08) * (p.vx * s > .1 ? 1 : .6) + (mate ? m.home : 0) + slop());
  }
  put(m, x, y) { const s = m.team ? 1 : -1; m.tx = s < 0 ? clamp(x, -T.L / 2 + T.mallet, -.05) : clamp(x, .05, T.L / 2 - T.mallet); m.ty = clamp(y, -T.W / 2 + T.mallet, T.W / 2 - T.mallet); }
}
