// One show, start to finish: balls, shells, crowd, barrages, kits and scoring. Owns the physics world.
// Reads button presses, writes a list of events. No drawing or sound, so Node can play thousands of these.
import { World, DT, rng } from './physics.js';
import { MORTAR } from './table.js';
import { COLOURS, SLOTS, TYPE, classify, fullName, worth, calibre } from './shells.js';
import { KITS, KIT, RULES } from './data.js';

const LAUNCH = { burst: 1.25, end: 2.7, quickEnd: 0.55 };   // seconds after the ball drops into the mortar
export const TIMING = LAUNCH;

export class Show {
  constructor({ seed = 1, kits = KITS.map((k) => k.id), mods = {}, first = false } = {}) {
    this.seed = seed;
    this.world = new World(seed);
    this.rand = rng(seed ^ 0x5bd1e995);
    this.pool = kits;
    this.kits = [];
    this.mods = { saveTime: 0, powder: 0, soon: 0, cheer: 0 };
    this.time = 0; this.acc = 0;
    this.score = 0;
    this.ball = 0;                         // which ball we are on, from 1
    this.balls = RULES.balls;
    this.crowd = 1;
    this.shells = [];                      // everything launched tonight, for the finale
    this.seen = new Set();
    this.lanes = [false, false, false];
    this.combo = { side: null, at: -99, n: 0 };
    this.barrage = null;
    this.toBarrage = RULES.barrageEvery; this.barrageN = 0;
    this.encored = false;
    this.nudges = 0;
    this.timers = [];
    this.out = [];
    this.bumps = 0;
    this.stats = { launches: 0, mostStars: 0, bumpers: 0, bothRamps: 0, skill: 0, crowd: 1, barrages: 0, banks: 0, score: 0, spins: 0, cal: 0, kinds: 0, combos: 0, comboBest: 0, jackpots: 0, best: 0, encores: 0, setPieces: 0, rampL: 0, rampR: 0 };
    this.shell = this.#fresh();
    this.merge(mods);
    this.first = first;
    if (first) this.#nextBall(); else this.#offer();
  }

  // ---- small helpers -------------------------------------------------------------------------
  say(t, o) { this.out.push({ t, ...o }); }
  take() { const e = this.out; this.out = []; return e; }
  after(s, fn) { this.timers.push({ at: this.time + s, fn }); }
  add(points) { const p = Math.round(points / 10) * 10; this.score += p; this.stats.score = this.score; return p; }
  count(k, n = 1) { this.stats[k] = (this.stats[k] || 0) + n; }
  peak(k, v) { if (v > (this.stats[k] || 0)) this.stats[k] = v; }
  get live() { return this.world.balls.length; }
  get worth() { return worth(this.shell, { crowd: this.crowd, fresh: !this.seen.has(this.type.id), mods: this.mods }); }
  get type() { return classify(this.shell.stars, this.shell.fx); }
  get saving() { return this.saveUntil != null && this.time < this.saveUntil; }

  merge(mods) {
    for (const [k, v] of Object.entries(mods)) this.mods[k] = typeof v === 'number' && k !== 'pay' ? (this.mods[k] || 0) + v : k === 'pay' ? (this.mods.pay || 1) * v : v;
    const m = this.mods, w = this.world;
    if (m.flat) w.g = 36;
    if (m.magnet) w.magnet = 130;
    if (m.post) w.post.off = false;
    if (m.third) w.flippers[2].live = true;
    if (m.bats) for (const f of w.flippers.slice(0, 2)) f.len = 3.02;
    if (mods.spare) this.balls++;
  }

  #fresh() {
    const s = { stars: [], fx: [], powder: 0 };
    this.inlane = { L: true, R: true };
    if (this.mods?.mix) { const c = COLOURS[Math.floor(this.rand() * 5)]; s.stars.push(c, c); }
    return s;
  }

  #offer() {
    this.phase = 'pick';
    const left = this.pool.filter((id) => !this.kits.includes(id) && !(id === 'flat' && this.mods.flat));
    this.offer = [];
    while (this.offer.length < 3 && left.length) this.offer.push(left.splice(Math.floor(this.rand() * left.length), 1)[0]);
    if (!this.offer.length) { this.#nextBall(); return; }
    this.say('offer', { kits: this.offer });
  }
  pick(id) {
    if (this.phase !== 'pick' || !this.offer.includes(id)) return;
    this.kits.push(id); this.merge(KIT[id].mods);
    if (id === 'mix' && !this.shell.stars.length) this.shell = this.#fresh();
    this.say('kit', { id });
    this.#nextBall();
  }

  #nextBall() {
    this.ball++;
    this.phase = 'aim';
    this.saveUntil = null; this.entered = false;
    this.nudges = 0; this.world.tilted = false;
    this.world.kickback = this.mods.springs ? { L: 1, R: 1 } : { L: 0, R: 0 };
    this.world.resetTargets();
    this.lanes = [false, false, false]; this.lanesDone = false;
    this.skill = Math.floor(this.rand() * 3);
    this.skillLive = true;
    this.world.addBall();
    this.say('ball', { n: this.ball, of: this.balls, skill: this.skill });
  }

  // ---- buttons -------------------------------------------------------------------------------
  flip(id, on) {
    this.world.press(id, on);
    if (on && this.phase === 'play' && !this.skillLive) { const l = this.lanes; id === 'L' ? l.push(l.shift()) : l.unshift(l.pop()); }
    if (on && this.sky && this.sky.shown && this.time > this.sky.shown + 0.55) this.sky.end = Math.min(this.sky.end, this.time);   // skip the rest of the view
  }
  plunge(power) { if (this.phase !== 'aim' && !this.world.onPlunger()) return false; if (!this.world.plunge(power)) return false; if (this.phase === 'aim') { this.phase = 'play'; if (this.mods.two) this.after(1.6, () => this.#feed()); } return true; }
  nudge(dx) {
    if (this.phase !== 'play' || this.world.tilted) return;
    this.world.nudge(dx * 7, dx ? 4 : 9);
    this.nudges += 1;
    this.say('nudge', { dx, level: this.nudges });
    if (this.nudges > 3.2) { this.world.tilted = true; for (const f of this.world.flippers) f.on = false; this.say('tilt', {}); }
  }

  // Put a ball on the plunger and fire it by itself.
  #feed() { if (this.phase === 'over') return; this.world.addBall(); this.after(0.35, () => this.world.plunge(0.35 + this.rand() * 0.4)); }

  // ---- time ----------------------------------------------------------------------------------
  tick(seconds) {
    this.acc += Math.min(0.1, seconds);
    while (this.acc >= DT) { this.acc -= DT; this.step(); }
  }
  step() {
    this.time += DT;
    this.world.step();
    if (this.nudges > 0) this.nudges = Math.max(0, this.nudges - 0.45 * DT);
    if (this.timers.length) for (let i = this.timers.length - 1; i >= 0; i--) if (this.time >= this.timers[i].at) { const [t] = this.timers.splice(i, 1); t.fn(); }
    if (this.sky && this.time >= this.sky.end) this.#release();
    if (this.world.events.length) for (const e of this.world.take()) this.#on(e);
  }

  // ---- the table talks back ------------------------------------------------------------------
  #on(e) {
    const c = this.crowd;
    switch (e.t) {
      case 'bumper':
        this.count('bumpers'); this.powder(1 + this.mods.powder); this.add(100 * c);
        if (this.mods.magpie && ++this.bumps % 8 === 0) this.star('white', e);
        break;
      case 'spin': this.count('spins'); this.powder(0.34 * (1 + this.mods.powder)); this.add(50 * c); break;
      case 'sling': this.add(20 * c); break;
      case 'target':
        this.star(e.star, e); this.add(500 * c);
        if (e.star === 'red' && this.world.targets.every((t) => !t.drop || !t.up)) {
          this.count('banks'); this.powder(6); this.say('bank', { points: this.add(3000 * c) });
          this.after(0.7, () => { this.world.resetTargets(); this.say('reset', {}); });
        }
        break;
      case 'roll': this.#roll(e); break;
      case 'ramp': this.#ramp(e.id, e.ball); break;
      case 'mortar': this.#mortar(e.ball); break;
      case 'drain': this.#drain(e.ball); break;
      case 'lost': this.world.drop(e.ball); this.#feed(); break;
      case 'gate': if (e.id === 'laneGate') this.#enter(); break;
    }
    // The first thing the ball touches ends the skill shot.
    if (this.skillLive && (e.t === 'bumper' || e.t === 'target' || e.t === 'sling')) this.skillLive = false;
    this.say(e.t, e);
  }

  #enter() {
    if (this.entered) return;
    this.entered = true;
    this.saveUntil = this.time + Math.max(3, RULES.saveTime + this.mods.saveTime);
    this.say('saver', { until: this.saveUntil });
  }

  powder(n) {
    const a = calibre(this.shell.powder); this.shell.powder += n;
    const b = calibre(this.shell.powder);
    if (Math.floor(b) > Math.floor(a)) this.say('calibre', { inch: Math.floor(b) });
  }

  star(colour, at = {}) {
    this.count('star:' + colour);
    if (this.barrage) {
      const b = this.barrage, n = ++b.hits; if (b.load < RULES.salvoLoad && ++b.load === RULES.salvoLoad) this.say('loaded', {});
      const value = this.add(1500 * this.crowd * Math.min(20, n));
      this.say('pop', { stars: [colour], cal: 3, value, x: at.x, y: at.y, n });
      return;
    }
    const s = this.shell, was = this.type.id;
    let lost = null;
    if (s.stars.length >= SLOTS) lost = s.stars.shift();
    s.stars.push(colour);
    this.peak('mostStars', s.stars.length);
    this.say('star', { colour, lost, type: this.type, changed: was !== this.type.id, n: s.stars.length, x: at.x, y: at.y });
  }

  effect(id) {
    if (this.barrage) return;
    if (this.shell.fx.includes(id)) this.powder(4);
    else { this.shell.fx.push(id); this.say('effect', { id }); }
  }

  #roll(e) {
    const c = this.crowd;
    if (e.id === 'orbitL') { this.star('gold', { x: 1.1, y: 26.8 }); this.add(1000 * c); }
    else if (e.id === 'orbitR') { this.star('green', { x: 18.9, y: 26.8 }); this.add(1000 * c); }
    else if (e.id.startsWith('top')) {
      if (e.up) return;                    // only a ball coming down a lane counts, not one the bumpers threw back up
      const i = +e.id[3];
      if (this.skillLive) {
        this.skillLive = false;
        if (i === this.skill) { this.count('skill'); this.powder(12); this.effect('crackle'); this.say('skill', { points: this.add(10000 * c), lane: i }); }
      }
      if (!this.lanes[i]) { this.lanes[i] = true; this.star('white', { x: 8.4 + i * 2.4, y: 34.4 }); this.add(500 * c); }
      if (this.lanes.every(Boolean) && !this.lanesDone) { this.lanesDone = true; this.effect('crackle'); this.powder(6); this.say('lanes', { points: this.add(5000 * c) }); }
    } else if (e.id.startsWith('in')) {     // each inlane packs one star per shell
      const side = e.id[2]; this.powder(1); this.add(100 * c);
      if (this.inlane[side] && !this.barrage) { this.inlane[side] = false; this.star(side === 'L' ? 'gold' : 'green', { x: side === 'L' ? 2.45 : 17.55, y: 11 }); }
    }
  }

  // Finished lanes stay lit, and pack nothing more, until a ramp or a launch clears them. Bumpers alone would refill them for ever.
  #relight() { if (this.lanesDone) { this.lanesDone = false; this.lanes = [false, false, false]; this.say('relight', {}); } }
  #ramp(side, ball) {
    this.#relight();
    this.count('ramp' + side);
    if (this.stats.rampL && this.stats.rampR) this.peak('bothRamps', 1);
    const quick = this.time - this.combo.at < RULES.comboTime, other = quick && this.combo.side !== side;
    this.combo = { side, at: this.time, n: other ? this.combo.n + 1 : 1 };
    this.peak('comboBest', this.combo.n);
    this.effect(side === 'L' ? 'willow' : 'ring');
    if (this.combo.n >= 2) { this.count('combos'); this.effect('split'); this.powder(3); }
    this.say('rampDone', { side, n: this.combo.n, points: this.add(2000 * this.combo.n * this.crowd), ball: ball.id });
  }

  // ---- the mortar ----------------------------------------------------------------------------
  #mortar(ball) {
    if (this.barrage) { this.#salvo(ball); return; }
    if (this.live > 1 || this.world.tilted || !this.shell.stars.length) { this.#launch(true); this.after(LAUNCH.quickEnd, () => this.#kick(ball)); return; }
    this.#launch(false);
    this.sky = { ball, end: this.time + LAUNCH.end, shown: this.time + LAUNCH.burst };
  }

  #launch(quick) {
    const s = this.shell, type = this.type, fresh = !this.seen.has(type.id), crowdWas = this.crowd;
    const value = this.worth, rec = { type: type.id, name: fullName(type, s.fx), stars: [...s.stars], fx: [...s.fx], cal: calibre(s.powder), value, fresh };
    this.shell = this.#fresh(); this.#relight();
    this.shells.push(rec);
    this.seen.add(type.id);
    this.count('launches'); this.count('type:' + type.id); for (const f of rec.fx) this.count('fx:' + f);
    this.peak('cal', Math.floor(rec.cal)); this.peak('best', value);
    this.stats.kinds = this.seen.size;
    if (type.hand === '5') this.count('setPieces');
    if (rec.stars.length) { this.toBarrage--; this.saveUntil = Math.max(this.saveUntil || 0, this.time + LAUNCH.end + 5); }
    this.say('launch', { shell: rec, quick, burst: LAUNCH.burst });
    this.after(LAUNCH.burst, () => {
      let total = this.add(value);
      if (this.mods.pair) { this.shells.push({ ...rec, value: 0, twin: true }); total += this.add(value / 2); this.after(0.35, () => this.say('twin', { shell: rec })); }
      const good = rec.stars.length >= 2 && !(this.mods.snob && !fresh);
      if (good) this.cheer(1 + this.mods.cheer + (fresh && rec.stars.length >= 4 ? 1 : 0));
      this.say('burst', { shell: rec, value: total, quick, crowdWas });
      if ((type.hand === '5' || type.id === 'works') && !this.setEncore) { this.setEncore = true; this.#encore('A set piece'); }
      if (this.toBarrage <= 0) this.#startBarrage();
    });
  }

  cheer(n) {
    const was = this.crowd;
    this.crowd = Math.max(1, Math.min(RULES.crowdMax, this.crowd + n));
    this.peak('crowd', this.crowd);
    if (this.crowd !== was) this.say('crowd', { level: this.crowd, was });
    if (this.crowd >= RULES.encoreAt && !this.encored) { this.encored = true; this.#encore('The crowd wants more'); }
  }
  #encore(why) { this.balls++; this.count('encores'); this.say('encore', { why }); }

  #release() {
    const { ball } = this.sky; this.sky = null;
    this.#kick(ball);
    if (this.barrage && !this.barrage.out) {
      this.barrage.out = true;
      for (let i = 1; i < RULES.barrageBalls; i++) this.after(i * 0.55, () => { const b = this.world.addBall(MORTAR.x, MORTAR.y); b.held = true; this.#kick(b); });
      this.say('barrageGo', {});
    }
    this.say('back', {});
  }

  // The mortar lobs the ball on to a wire rail, which rolls it down to a flipper. Sides take turns.
  #kick(ball) {
    if (!this.world.balls.includes(ball)) return;
    this.side = this.side === 'L' ? 'R' : 'L';
    this.world.lob(ball, this.side);
    this.say('kick', { x: MORTAR.x, y: MORTAR.y, side: this.side });
  }

  // ---- barrage: every ball in play, every hit a firework --------------------------------------
  #startBarrage() {
    this.barrageN++; this.count('barrages');
    this.toBarrage = Math.max(1, RULES.barrageEvery + this.barrageN - this.mods.soon);
    this.barrage = { hits: 0, salvos: 0, load: 0, out: false, until: this.time + RULES.barrageSave + 2 };
    this.saveUntil = this.time + RULES.barrageSave + 1.5;
    this.say('barrage', { n: this.barrageN });
    if (!this.sky) { this.barrage.out = true; for (let i = 0; i < RULES.barrageBalls - this.live; i++) this.after(0.4 + i * 0.6, () => this.#feed()); }
  }
  #salvo(ball) {
    const b = this.barrage;
    this.after(LAUNCH.quickEnd, () => this.#kick(ball));
    if (b.load < RULES.salvoLoad) { this.say('dry', { need: RULES.salvoLoad - b.load, points: this.add(1000 * this.crowd) }); return; }
    b.load = 0; b.salvos++; this.count('jackpots');
    const value = this.add(20000 * this.crowd * Math.min(5, b.salvos)), set = COLOURS.map((c) => ({ stars: [c, c, c], fx: [], cal: 4 + b.salvos }));
    this.shells.push({ type: 'chrys', name: 'Salvo', stars: COLOURS.slice(), fx: ['crackle'], cal: 5 + b.salvos, value, salvo: true });
    this.say('salvo', { n: b.salvos, value, set });
  }

  // ---- losing a ball -------------------------------------------------------------------------
  #drain(ball) {
    this.world.drop(ball);
    if (this.saving && !this.world.tilted) { this.say('saved', {}); if (!this.barrage) this.saveUntil = Math.min(this.saveUntil, this.time + 5); this.after(0.3, () => this.#feed()); this.pending = (this.pending || 0) + 1; this.after(0.36, () => this.pending--); return; }
    const left = this.live + (this.pending || 0);
    if (this.barrage && left <= 1) { this.say('barrageEnd', { hits: this.barrage.hits, salvos: this.barrage.salvos }); this.barrage = null; if (left === 1) this.saveUntil = this.time + 3; }
    if (left > 0) return;
    this.barrage = null;
    const s = this.shell, spoiled = s.stars.length > 0 && !this.mods.dry ? { name: fullName(this.type, s.fx), stars: [...s.stars] } : null;
    if (!this.mods.dry) this.shell = this.#fresh();
    this.phase = 'gap'; this.sky = null;
    const was = this.crowd;
    if (!this.mods.loyal && this.crowd > 1) { this.crowd = Math.max(1, this.crowd - 2); }
    this.say('lostBall', { spoiled, kept: this.mods.dry && s.stars.length > 0, crowd: this.crowd, was, left: this.balls - this.ball });
    this.after(1.7, () => {
      if (this.ball >= this.balls) { this.phase = 'over'; this.say('over', { score: this.score }); } else this.#offer();
    });
  }

  // What to aim for next, for the arrows on the table and the first-show tips.
  advice() {
    const s = this.shell, n = s.stars.length;
    if (this.phase === 'aim') return { key: 'plunge' };
    if (this.phase !== 'play') return { key: null };
    if (this.barrage) return this.barrage.load >= RULES.salvoLoad ? { key: 'salvo', aims: ['mortar'] } : { key: 'load', aims: ['red', 'blue', 'gold', 'green'] };
    if (n === 0) return { key: 'pack', aims: ['red', 'blue', 'gold', 'green'] };
    if (n >= 3) return { key: 'launch', aims: ['mortar'] };
    return { key: 'more', aims: ['red', 'blue', 'mortar'] };
  }
}
export { TYPE };
