// One match: turns, aiming, slow motion, scoring. Knows nothing about menus or rewards.
import { makeWorld, step, flick, atRest, edgeDistance, copyWorld, scratchWorld, DT, DESK_W, DESK_H } from './physics.js';
import { think } from './ai.js';
import { penBody, propBody, deskById, TRAILS, CHEERS, TALK } from './data.js';
import { play, buzz } from './audio.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const guideSim = scratchWorld();
const MAX_BITS = 48;

export class Match {
  /**
   * cfg: { players:[{name,pen,look,human,skill}], desk, props, target, trail, guide, longGuide, teach, first }
   * ui:  { turn, score, pop, hint, talk, shake, zoom, roundEnd, matchEnd, slowFrames }
   */
  constructor(stage, ui, cfg) {
    this.stage = stage; this.ui = ui; this.cfg = cfg;
    this.score = [0, 0]; this.first = cfg.first ?? (Math.random() < 0.5 ? 0 : 1);
    this.stats = { flicks: 0, kos: 0, spin: 0, one: 0, clutch: 0, selfOut: 0 };
    this.bits = Array.from({ length: MAX_BITS }, () => ({ t: 0 })); this.bitAt = 0;
    this.trail = []; this.trailCol = TRAILS.find((t) => t.id === cfg.trail)?.colour;
    this.aim = { on: false, dir: 0, power: 0, c: 0 };
    this.paused = false; this.dirty = true; this.acc = 0; this.slow = 0;
    this.frames = 0; this.frameSum = 0;
    this.startRound();
  }

  startRound() {
    const { players, props = [], desk } = this.cfg;
    const j = () => Math.random() - 0.5;
    const bodies = players.map((p, i) => {
      const b = penBody(p.pen, p.look, { id: i, x: i ? 730 : 230, y: 300 + j() * 170, a: (i ? -1 : 1) * Math.PI / 2 + j() * 1.3 });
      b.pen = p.pen; b.look = p.look;
      return b;
    });
    const spots = [[480, 150], [480, 450], [480, 300]].sort(j);
    props.forEach((t, i) => bodies.push(propBody(t, 2 + i, spots[i][0] + j() * 90, spots[i][1] + j() * 60, j() * 3)));
    this.world = makeWorld(bodies, deskById(desk).mu);
    this.baseMu = this.world.mu;
    this.world.onHit = (x, y, p) => this.onHit(x, y, p);
    this.world.onFall = (b) => this.onFall(b);
    this.stage.sprites.clear();
    this.trail.length = 0;
    this.turn = this.first; this.shots = [0, 0]; this.total = 0; this.last = null;
    this.ui.score(this.score); this.ui.turn(-1);
    this.go('intro');
    this.ui.pop(this.score[0] + this.score[1] ? `Round ${this.score[0] + this.score[1] + 1}` : 'Pen Fight!', '', this.cfg.intro || '');
    play('bell');
  }

  go(state) { this.state = state; this.t = 0; this.dirty = true; }
  get human() { return this.cfg.players[this.turn].human; }

  beginTurn() {
    const w = this.world;
    if (this.total === 12 || this.total === 20) {
      w.mu = this.baseMu * (this.total === 12 ? 0.75 : 0.6);
      this.ui.pop('Desk polished!', '', 'Everything slides further now');
    }
    this.aim.on = false; this.aim.c = 0; this.aim.power = 0.6;
    this.trail.length = 0;
    const me = w.bodies[this.turn], opp = w.bodies[1 - this.turn];
    this.aim.dir = Math.atan2(opp.y - me.y, opp.x - me.x);
    this.ui.turn(this.turn);
    if (this.human) this.go('aim');
    else { this.brain = think(w, this.turn, 1 - this.turn, this.cfg.players[this.turn].skill); this.plan = null; this.go('think'); }
  }

  shoot(a) {
    const me = this.world.bodies[this.turn];
    this.last = { by: this.turn, c: a.c, power: a.power };
    this.shots[this.turn]++; this.total++;
    if (this.cfg.players[this.turn].human && this.turn === 0) this.stats.flicks++;
    flick(me, a.dir, a.power, a.c);
    play('flick', a.power); buzz(12);
    this.aim.on = false; this.acc = 0; this.world.hit = false;
    this.ui.hint(''); this.go('move');
  }

  onHit(x, y, p) {
    const k = clamp(p / 700, 0, 1);
    play('hit', k);
    if (k > 0.12) this.burst(x, y, 3 + Math.round(k * 9), 60 + k * 260, '#fff3cf');
    if (k > 0.42 && !calm.matches) this.ui.shake(k * 9);
    if (k > 0.3) buzz(Math.round(k * 35));
  }

  onFall(b) {
    b.fall = 0;
    // Make sure it clears the edge instead of hovering there.
    const ox = b.x < 0 ? -1 : b.x > DESK_W ? 1 : 0, oy = b.y < 0 ? -1 : b.y > DESK_H ? 1 : 0;
    if (ox && b.vx * ox < 260) b.vx = ox * 260;
    if (oy && b.vy * oy < 260) b.vy = oy * 260;
    play('fall');
    if (b.kind !== 'pen') return;
    buzz([30, 40, 60]);
    if (this.world.bodies.slice(0, 2).filter((p) => !p.alive).length === 1) {
      this.slow = calm.matches ? 0 : 0.42;
      if (!calm.matches) this.ui.zoom(this.stage.toScreen(b.x, b.y));
    }
  }

  burst(x, y, n, speed, colour) {
    if (this.stage.quality <= 1) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) {
      const p = this.bits[this.bitAt = (this.bitAt + 1) % MAX_BITS], a = Math.random() * 6.28, v = speed * (0.3 + Math.random());
      p.x = x; p.y = y; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.t = p.life = 0.25 + Math.random() * 0.3; p.c = colour; p.z = 2 + Math.random() * 4;
    }
  }

  /** Advance by real time dt and draw if something changed. */
  frame(dt) {
    if (this.paused) { if (this.dirty) this.render(); return; }
    this.t += dt;
    const s = this.state;
    if (s === 'intro' && this.t > 1) this.beginTurn();
    else if (s === 'think') this.runBrain();
    else if (s === 'windup') {
      this.aim.power = this.plan.power * Math.min(1, this.t / 0.42); this.dirty = true;
      if (this.t > 0.6) this.shoot(this.plan);
    } else if (s === 'move') this.simulate(dt);
    else if (s === 'over') { this.simulate(dt); if (this.t > 1.5) this.closeRound(); }
    if (s === 'aim' && this.cfg.teach && !this.aim.on) this.dirty = true;
    let live = false;
    for (const p of this.bits) if (p.t > 0) { p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.93; p.vy *= 0.93; live = true; }
    if (live) this.dirty = true;
    if (this.dirty) this.render();
  }

  runBrain() {
    // At most ~6 ms of bot thinking per frame, so animation never stutters on slow phones.
    if (!this.plan) {
      const end = performance.now() + 6;
      do { const r = this.brain.next(); if (r.done) { this.plan = r.value; break; } } while (performance.now() < end);
    }
    if (this.plan && this.t > 0.65) { Object.assign(this.aim, this.plan, { on: true, power: 0 }); this.go('windup'); }
  }

  simulate(dt) {
    const w = this.world;
    this.watchSpeed(dt);
    let k = 1;
    if (this.slow > 0) { this.slow -= dt; k = 0.28; if (this.slow <= 0) this.ui.zoom(null); }
    this.acc = Math.min(this.acc + dt * k, 0.1);
    while (this.acc >= DT) {
      this.acc -= DT; step(w);
      for (const b of w.bodies) if (!b.alive && b.fall < 1) { b.fall += DT / 0.6; b.x += b.vx * DT; b.y += b.vy * DT; b.a += b.w * DT; }
    }
    const me = w.bodies[0];
    if (this.trailCol && this.last?.by === 0 && me.alive && (me.vx || me.vy || me.w)) {
      this.trail.push(me.x + Math.cos(me.a) * (me.hl - me.off), me.y + Math.sin(me.a) * (me.hl - me.off));
      if (this.trail.length > 120) this.trail.splice(0, 2);
    }
    this.dirty = true;
    if (this.state === 'move' && atRest(w) && w.bodies.every((b) => b.alive || b.fall >= 1)) this.endTurn();
  }

  /** If frames stay slow while things move, tell the UI to drop the resolution a notch. */
  watchSpeed(dt) {
    if (dt > 0.2) return;
    this.frames++; this.frameSum += dt;
    if (this.frames === 45) { if (this.frameSum / 45 > 0.0235) this.ui.slowFrames(); this.frames = this.frameSum = 0; }
  }

  endTurn() {
    const [a, b] = this.world.bodies;
    if (a.alive && b.alive) {
      const near = [a, b].findIndex((p) => edgeDistance(p, this.world) < 20);
      if (near >= 0 && this.world.hit) { this.ui.pop(near && !this.cfg.players[1].human ? 'So close!' : 'Bach gaya!', '', 'Hanging on the edge'); play('gasp'); }
      else if (!this.world.hit && Math.random() < 0.3 && !this.human) this.ui.talk(this.turn, 'Oho, miss!');
      this.turn = 1 - this.turn;
      this.beginTurn();
      return;
    }
    this.ui.turn(-1);
    if (!a.alive && !b.alive) { this.winner = -1; this.ui.pop('Dono gaye!', '', 'Both fell. Replay the round'); return this.go('over'); }
    const win = a.alive ? 0 : 1, l = this.last, two = this.cfg.players[1].human;
    this.winner = win; this.score[win]++; this.first = 1 - win;
    const tags = [];
    if (win === 0) {
      this.stats.kos++;
      if (l.by === 0) {
        if (Math.abs(l.c) > 0.55) { this.stats.spin++; tags.push('Spin KO'); }
        if (this.shots[0] === 1) { this.stats.one++; tags.push('First-flick KO'); }
        if (edgeDistance(a, this.world) < 60) { this.stats.clutch++; tags.push('Edge survivor'); }
      } else this.stats.selfOut++;
    }
    const line = l.by !== win ? 'Khud gir gaya!' : win === 0 || two ? pick(CHEERS) : 'Pen gaya!';
    this.ui.score(this.score);
    this.ui.pop(line, win === 0 || two ? 'good' : 'bad', two ? `${this.cfg.players[win].name} takes the round` : tags.join('  +  ') || (win ? `${this.cfg.players[1].name} takes the round` : 'You take the round'));
    if (win === 0 || two) { play('cheer'); const p = this.world.bodies[win]; ['#f4b91f', '#e23b3b', '#fff', '#2a62ea'].forEach((c) => this.burst(p.x, p.y, 10, 420, c)); }
    else play('lose');
    if (!two) this.ui.talk(1, pick(win ? TALK.botWin : TALK.botLose));
    this.ui.roundEnd(win, this);
    this.go('over');
  }

  closeRound() {
    this.ui.zoom(null);
    const w = this.score.findIndex((s) => s >= this.cfg.target);
    if (w >= 0) { this.go('done'); this.ui.matchEnd(w, this); } else this.startRound();
  }

  // ---- aiming ----
  pullMax() { return clamp(Math.min(this.stage.w, this.stage.h) * 0.34, 95, 200); }
  /** Where on the pen (-1 tail .. 1 tip) a desk point is; null if it is not near the pen. */
  spot(p, reach) {
    const b = this.world.bodies[this.turn];
    const dx = p.x - b.x, dy = p.y - b.y, ca = Math.cos(b.a), sa = Math.sin(b.a);
    const u = (dx * ca + dy * sa + b.off) / b.hl, v = Math.abs(-dx * sa + dy * ca);
    return v < reach && Math.abs(u) < 1 + reach / b.hl ? clamp(u, -1, 1) : null;
  }
  down(px, py) {
    if (this.state !== 'aim' || this.paused) return false;
    const c = this.spot(this.stage.toWorld(px, py), 34 / this.stage.cam.s);
    if (c !== null) this.aim.c = Math.abs(c) < 0.12 ? 0 : c; // small sweet spot for a clean centre hit
    this.from = { x: px, y: py }; this.aim.on = false; this.dirty = true;
    return true;
  }
  move(px, py) {
    if (!this.from || this.state !== 'aim') return;
    const dx = this.from.x - px, dy = this.from.y - py, d = Math.hypot(dx, dy), dead = 12;
    if (d < dead) this.aim.on = false;
    else {
      const v = this.stage.dirToWorld(dx, dy);
      this.aim.dir = Math.atan2(v.y, v.x); this.aim.on = true;
      const power = clamp((d - dead) / (this.pullMax() - dead), 0, 1);
      if (Math.floor(power * 10) !== Math.floor(this.aim.power * 10)) play('tick');
      this.aim.power = power;
    }
    this.dirty = true;
  }
  up(cancel) {
    if (!this.from) return;
    this.from = null; this.dirty = true;
    if (this.aim.on && !cancel && this.state === 'aim') this.shoot(this.aim); else this.aim.on = false;
  }
  key(k, fine) {
    if (this.state !== 'aim' || this.paused || this.from) return false;
    const a = this.aim, was = a.on; a.on = true; this.dirty = true;
    const t = fine ? 0.01 : 0.045;
    if (k === 'ArrowLeft') a.dir -= t; else if (k === 'ArrowRight') a.dir += t;
    else if (k === 'ArrowUp') a.power = clamp(a.power + 0.04, 0, 1); else if (k === 'ArrowDown') a.power = clamp(a.power - 0.04, 0, 1);
    else if (k === 'a' || k === 'A') a.c = clamp(a.c - 0.1, -1, 1); else if (k === 'd' || k === 'D') a.c = clamp(a.c + 0.1, -1, 1);
    else if (k === ' ' && was) this.shoot(a);
    else if (k !== ' ') { a.on = was; return false; }
    return true;
  }

  // ---- drawing ----
  render() {
    this.dirty = false;
    const st = this.stage, g = st.ctx, w = this.world;
    st.clear();
    const fallen = w.bodies.filter((b) => !b.alive);
    st.deskSpace();
    for (const b of fallen) if (b.fall < 1) { g.save(); if (b.fall > 0.4) st.clipFloor(); st.body(b, b.x, b.y, b.a, b.fall); g.restore(); }
    this.drawTrail(g);
    if (this.state === 'aim') this.ring(g);
    for (const b of w.bodies) if (b.alive) st.body(b, b.x, b.y, b.a);
    if (this.aim.on && (this.state === 'aim' || this.state === 'windup')) this.drawAim(g);
    else if (this.state === 'aim') { this.dotOn(g); if (this.cfg.teach) this.drawTeach(g); }
    for (const p of this.bits) if (p.t > 0) { g.globalAlpha = p.t / p.life; g.fillStyle = p.c; g.fillRect(p.x - p.z / 2, p.y - p.z / 2, p.z, p.z); }
    g.globalAlpha = 1;
  }

  drawTrail(g) {
    const t = this.trail; if (t.length < 4) return;
    g.lineWidth = 3.5; g.lineCap = 'round'; g.globalAlpha = 0.6;
    if (this.trailCol === 'multi') {
      const cols = ['#ff4f8b', '#ffc21a', '#2fb457', '#2a9be0', '#9a46e0'];
      cols.forEach((c, k) => { g.strokeStyle = c; g.beginPath(); const n = t.length / 2, a = Math.floor(k * n / 5), b = Math.min(n - 1, Math.floor((k + 1) * n / 5)); g.moveTo(t[a * 2], t[a * 2 + 1]); for (let i = a; i <= b; i++) g.lineTo(t[i * 2], t[i * 2 + 1]); g.stroke(); });
    } else { g.strokeStyle = this.trailCol; g.beginPath(); g.moveTo(t[0], t[1]); for (let i = 2; i < t.length; i += 2) g.lineTo(t[i], t[i + 1]); g.stroke(); }
    g.globalAlpha = 1;
  }

  outline(g, b, x, y, a, grow) {
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath();
    g.roundRect(-b.L / 2 - b.off - grow, -b.r - grow, b.L + grow * 2, (b.r + grow) * 2, b.r + grow); g.restore();
  }
  ring(g) {
    const b = this.world.bodies[this.turn];
    this.outline(g, b, b.x, b.y, b.a, 7); g.strokeStyle = '#ffd34d'; g.lineWidth = 3; g.stroke();
  }
  contact() {
    const b = this.world.bodies[this.turn], d = this.aim.c * b.hl - b.off;
    return { x: b.x + Math.cos(b.a) * d, y: b.y + Math.sin(b.a) * d };
  }
  dotOn(g) {
    const p = this.contact();
    g.beginPath(); g.arc(p.x, p.y, 7, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1c1210'; g.stroke();
  }

  drawAim(g) {
    const a = this.aim, me = this.world.bodies[this.turn], p = this.contact();
    const dx = Math.cos(a.dir), dy = Math.sin(a.dir), len = 30 + a.power * 125;
    const col = a.power < 0.45 ? '#7be07b' : a.power < 0.8 ? '#ffcf3d' : '#ff5a47';
    if (this.state === 'aim' && this.cfg.guide) {
      // Ghost: run the real physics until first contact (or a set distance).
      copyWorld(guideSim, this.world); const s = guideSim.bodies[this.turn];
      flick(s, a.dir, a.power, a.c);
      const reach = this.cfg.longGuide ? 2000 : 330; let gone = 0, next = 22;
      g.fillStyle = 'rgba(255,255,255,.9)'; g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.2;
      for (let i = 0; i < 420 && s.alive && !guideSim.hit && gone < reach && (s.vx || s.vy || s.w); i++) {
        step(guideSim); gone += Math.hypot(s.vx, s.vy) * DT;
        if (gone > next) { g.beginPath(); g.arc(s.x, s.y, 3.4, 0, 7); g.fill(); g.stroke(); next += 24; }
      }
      this.outline(g, me, s.x, s.y, s.a, 0); g.strokeStyle = s.alive ? '#fff' : '#ff5a47'; g.lineWidth = 2.5; g.globalAlpha = 0.85; g.stroke(); g.globalAlpha = 1;
    }
    // stretched rubber band behind, arrow in front
    const bx = p.x - dx * len, by = p.y - dy * len;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(20,12,8,.75)'; g.lineWidth = 10; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(bx, by); g.stroke();
    g.strokeStyle = col; g.lineWidth = 6; g.stroke();
    g.beginPath(); g.arc(bx, by, 13, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 3; g.strokeStyle = '#1c1210'; g.stroke();
    const ax = p.x + dx * (20 + a.power * 42), ay = p.y + dy * (20 + a.power * 42);
    g.fillStyle = col; g.beginPath(); g.moveTo(ax + dx * 20, ay + dy * 20); g.lineTo(ax - dy * 13, ay + dx * 13); g.lineTo(ax + dy * 13, ay - dx * 13); g.closePath(); g.fill(); g.lineWidth = 2.5; g.stroke();
    this.dotOn(g);
  }

  /** First-game demo: a ghost finger pulls back and lets go. */
  drawTeach(g) {
    const u = (this.t % 2) / 2, p = this.contact(), a = this.aim.dir, k = u < 0.6 ? u / 0.6 : 1, d = 20 + 115 * k * k * (3 - 2 * k);
    const x = p.x - Math.cos(a) * d, y = p.y - Math.sin(a) * d;
    g.globalAlpha = u > 0.75 ? Math.max(0, (1 - u) * 4) : 1;
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 5; g.setLineDash([4, 12]); g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(x, y); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.arc(x, y, 20, 0, 7); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill(); g.strokeStyle = '#1c1210'; g.lineWidth = 3; g.stroke();
    g.globalAlpha = 1;
  }
}
