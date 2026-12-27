// Street cricket: when you swing decides where it goes, how hard decides how far, and swinging upwards lifts it.
// The batter stands at the middle of everything. z runs down the pitch (the bowler comes from -z), x is to the right, y up. Metres and seconds.
const G = 9.8, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const PITCH = { from: -15.2, bat: -.35, stumps: .75, wide: .2, tall: .8, window: .19 };
export const LEN = { full: { z: 2.2, y: .4 }, good: { z: 4.6, y: .72 }, short: { z: 7.4, y: 1.22 }, yorker: { z: .75, y: .14 } };
export const PLACES = { yard: { name: 'The courtyard', R: 25 }, beach: { name: 'The beach', R: 28 }, lights: { name: 'Under the lights', R: 31 } };
export const BOWLER = { easy: { pace: [.05, .4], line: .55, tricks: .1, men: 5, run: 2.5, drop: .5 }, medium: { pace: [.25, .7], line: .4, tricks: .35, men: 6, run: 2.9, drop: .36 }, hard: { pace: [.45, 1], line: .3, tricks: .6, men: 7, run: 3.2, drop: .24 } };
export const BATTER = { easy: { off: .62, power: [.25, .75] }, medium: { off: .46, power: [.35, .85] }, hard: { off: .33, power: [.5, 1] } };
const SPOTS = [[-58, .55], [34, .6], [-24, .9], [68, .9], [-98, .62], [104, .6], [8, .93], [-74, .93]];
// Chases: name, runs needed, balls, wickets in hand, place, bowling
export const CHASES = [['First over', 6, 6, 3, 'yard', 'easy'], ['Tea break', 10, 9, 3, 'yard', 'easy'], ['Mind the windows', 14, 12, 3, 'yard', 'easy'], ['Uncle is watching', 12, 9, 3, 'yard', 'easy'], ['Sand in your shoes', 16, 12, 3, 'beach', 'easy'], ['High tide', 14, 9, 3, 'beach', 'easy'], ['The big cousin', 14, 12, 3, 'yard', 'medium'], ['Before the rain', 18, 12, 3, 'beach', 'medium'], ['Two wickets left', 14, 10, 2, 'yard', 'medium'], ['Lamps on', 20, 12, 3, 'lights', 'medium'], ['Lunch money', 16, 9, 3, 'yard', 'medium'], ['Long way home', 30, 18, 4, 'beach', 'medium'], ['Quick singles', 12, 6, 3, 'lights', 'medium'], ['The rival street', 22, 15, 3, 'yard', 'hard'], ['Shell and seaweed', 17, 12, 3, 'beach', 'hard'], ['Last pair', 9, 8, 1, 'lights', 'hard'], ['Noise from the stands', 19, 12, 3, 'lights', 'hard'], ['One lost ball', 13, 9, 2, 'yard', 'hard'], ['Against the wind', 27, 18, 4, 'beach', 'hard'], ['Six to win it', 10, 6, 2, 'lights', 'hard'], ['Full house', 31, 21, 4, 'lights', 'hard'], ['Neighbourhood final', 19, 12, 2, 'yard', 'hard'], ['King tide', 21, 12, 3, 'beach', 'hard'], ['The cup', 32, 18, 4, 'lights', 'hard']].map(([name, need, balls, wickets, place, level]) => ({ name, need, balls, wickets, place, level }));
export const starsFor = (c, left, lost) => 1 + (lost <= 1 ? 1 : 0) + (left >= Math.ceil(c.balls / 5) ? 1 : 0);

const hop = (a, b, t0, len) => ({ a, b, t0, len, vy: (b.y - a.y) / len + G * len / 2 });
const along = (h, t) => { const u = (t - h.t0) / h.len, s = t - h.t0; return { x: h.a.x + (h.b.x - h.a.x) * u, y: Math.max(.036, h.a.y + h.vy * s - G * s * s / 2), z: h.a.z + (h.b.z - h.a.z) * u }; };

export class Gully {
  /** sides: [{bot}] in batting order. mode: chase (everyone together), match (each against each) or sixes (no fielders, only big hits count). */
  constructor({ sides, mode = 'chase', balls = 12, wickets = 3, need = 0, place = 'yard', level = 'easy', rand = Math.random }) {
    Object.assign(this, { sides, mode, balls, wickets, need, level, rand, R: PLACES[place].R, t: 0, events: [], over: false, bat: 0 }); this.inn = sides.map(() => ({ runs: 0, lost: 0, used: 0, log: [], best: 0, sixes: 0, fours: 0 })); this.team = { runs: 0, lost: 0, used: 0, log: [] }; this.setField(); this.ready(true);
  }
  get now() { return this.mode === 'chase' ? this.team : this.inn[this.bat]; }
  /** Runs still wanted by whoever is batting, or null when there is nothing to chase. */
  get wanted() { if (this.mode === 'chase') return Math.max(0, this.need - this.team.runs); const before = this.inn.slice(0, this.bat).map(i => i.runs); return before.length ? Math.max(0, Math.max(...before) + 1 - this.now.runs) : null; }
  setField() { const k = BOWLER[this.level].men, j = () => (this.rand() - .5); this.men = this.mode === 'sixes' ? [] : [[4, 13.6 / this.R], ...SPOTS.slice(0, k)].map(([a, d], i) => { const r = (d + (i ? j() * .06 : 0)) * this.R, q = (a + (i ? j() * 12 : 0)) * Math.PI / 180; return { x: Math.sin(q) * r, z: -Math.cos(q) * r }; }); }
  /** Who bowls: another player in a match, otherwise nobody in particular. People before bots, a new one each over. */
  bowler() { if (this.mode !== 'match') return null; const all = this.sides.map((s, i) => i).filter(i => i !== this.bat), folk = all.filter(i => !this.sides[i].bot), list = folk.length ? folk : all; return list[Math.floor(this.now.used / 6) % list.length]; }
  ready(first) { this.state = 'ready'; this.wait = this.t + (first ? 1.9 : 1.05); this.bowl = this.bowler(); this.d = null; this.hit = null; this.swung = false; this.gold = this.now.used % 6 === 5; this.events.push({ k: 'ready', bat: this.bat, bowl: this.bowl, first, gold: this.gold }); }
  /** A delivery. power 0..1 is pace, aim -1..1 the line, spin -1..1 how it turns off the ground, len one of LEN. */
  throwBall({ power = .5, aim = 0, spin = 0, len = 'good' }) { if (this.state !== 'bowl') return false; this.plan = { pace: clamp(power, 0, 1), line: clamp(aim, -1, 1), spin: clamp(spin, -1, 1), len: LEN[len] ? len : 'good' }; this.state = 'run'; this.goAt = this.t + .75; this.events.push({ k: 'run', time: .75 }); return true; }
  dream() { const L = BOWLER[this.level], r = this.rand, trick = r() < L.tricks, slow = trick && r() < .5, len = trick && !slow && r() < .5 ? 'yorker' : r() < .3 ? 'full' : r() < .72 ? 'good' : 'short'; return { pace: slow ? r() * .15 : L.pace[0] + r() * (L.pace[1] - L.pace[0]), line: (r() * 2 - 1) * L.line * (r() < .4 ? 1.5 : .8), spin: slow ? Math.sign(r() - .5) * (.5 + r() * .5) : 0, len }; }
  release() {
    const p = this.plan, l = LEN[p.len], T = 1.36 - p.pace * .56, cx = clamp(p.line * .46, -.62, .62), bx = cx - p.spin * (.35 + (1 - p.pace) * .5), a = { x: .5, y: 2.05, z: PITCH.from }, b = { x: bx, y: .036, z: -l.z }, c = { x: cx, y: l.y, z: PITCH.bat };
    const whole = PITCH.bat - PITCH.from, first = T * (-l.z - PITCH.from) / whole; this.d = { ...p, T, hops: [hop(a, b, this.t, first), hop(b, c, this.t + first, T - first)], bounce: this.t + first, land: b, at: c, bounced: false, kmh: Math.round(whole / T * 3.6 * 1.9) }; this.hitAt = this.t + T; this.state = 'ball'; this.events.push({ k: 'release', d: this.d });
    const s = this.sides[this.bat]; if (s.bot) { const B = BATTER[s.bot], r = this.rand, hard = (1 + p.pace * .35 + (p.len === 'yorker' ? .3 : 0) + Math.abs(p.spin) * .3); this.botErr = (r() + r() + r() - 1.5) * 1.35 * B.off * hard * 1.5; this.botSwing = { power: B.power[0] + r() * (B.power[1] - B.power[0]), lift: r() < .5 ? .5 + r() * .5 : 0, side: 0, age: 0 }; this.botAt = this.hitAt + clamp(this.botErr, -1.6, .9) * PITCH.window; }
  }
  /** Ball position now, or null when nobody has let go of it. */
  ball() { if (this.hit) { const i = clamp((this.t - this.hit.t0) * 60, 0, this.hit.path.length - 1), a = this.hit.path[Math.floor(i)], b = this.hit.path[Math.ceil(i)], f = i % 1; return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f }; } if (!this.d) return null; const h = this.d.hops, t = this.bowled ? Math.min(this.t, this.bowled) : this.t; return along(t < h[1].t0 ? h[0] : h[1], t); }
  /** s: {power 0..1, lift -1..1, side -1..1, age ms}. Says how the timing was, or null when there was nothing to swing at. */
  swing(s, force) {
    if (this.state !== 'ball' || this.swung) return null; const err = force ?? (this.t - (s.age || 0) / 1000 - this.hitAt) / PITCH.window; if (err < -2.2) return { at: -1, early: true }; this.swung = true; if (Math.abs(err) > 1) { this.events.push({ k: 'air', at: err }); return { at: clamp(err, -1, 1), miss: true }; }
    const c = this.d.at, q = 1 - Math.abs(err), perfect = Math.abs(err) < .27, edge = Math.abs(err) > .84, up = s.lift > .3 && !edge, r = this.rand, j = r() - .5; let speed = (8.5 + 16 * s.power) * (.5 + .5 * Math.min(1, q * 1.25)) * (perfect ? 1.14 : 1), a = err * 1.25 + c.x * .45 + (s.side || 0) * .22 + j * .12, el = up ? .34 + s.lift * .36 : .05 + r() * .03;
    if (up && q < .45) { el += .5 * (1 - q); speed *= .82; } if (up && this.d.len === 'yorker') el *= .45; if (up && this.d.len === 'full') speed *= 1.06; if (!up && this.d.len === 'short') el += .12; if (edge) { a = Math.sign(err) * (1.65 + r() * .5); speed = 6 + s.power * 5; el = .1 + r() * .25; }
    this.fly({ x: c.x, y: c.y, z: c.z }, speed, clamp(a, -2.3, 2.3), el); const o = { k: 'hit', at: err, perfect, edge, up, power: s.power, speed, ...this.hit.end, x: c.x, y: c.y, z: c.z, far: this.hit.far }; this.events.push(o); this.state = 'play'; this.until = this.t + this.hit.end.t + this.hit.end.hold; return { at: err, perfect, edge, up };
  }
  /** Works out the whole flight at once, and which fielder gets there first. */
  fly(p, speed, angle, el) {
    const path = [], R = this.R; let { x, y, z } = p, h = speed * Math.cos(el), vx = Math.sin(angle) * h, vz = -Math.cos(angle) * h, vy = speed * Math.sin(el), dropped = 0, crossed = -1, clean = false, far = 0; const dt = 1 / 60;
    for (let i = 0; i < 480; i++) { path.push({ x, y, z, air: !dropped }); if (!dropped) far = Math.hypot(x, z); if (crossed < 0 && Math.hypot(x, z) >= R) { crossed = i; clean = !dropped; } if (Math.hypot(x, z) > R + 16 || crossed >= 0 && i > crossed + 130) break; const roll = y < .05 && Math.abs(vy) < .8, v = Math.hypot(vx, vz); if (roll) { vy = 0; y = .036; const k = Math.max(0, 1 - 2.4 * dt / Math.max(.01, v)); vx *= k; vz *= k; if (v < .15) break; } else { vy -= G * dt; const k = 1 - .006 * Math.hypot(v, vy) * dt * 6; vx *= k; vz *= k; } x += vx * dt; z += vz * dt; y += vy * dt; if (y < .036) { y = .036; vy = Math.abs(vy) * .48; vx *= .8; vz *= .8; dropped++; } }
    const L = BOWLER[this.level]; let best = null; this.men.forEach((m, k) => { for (let i = 8; i < path.length; i += 2) { if (best && i >= best.i || crossed >= 0 && i >= crossed) break; const q = path[i]; if (q.y > 2.1) continue; if (Math.hypot(q.x - m.x, q.z - m.z) <= L.run * Math.max(0, i / 60 - .45) + .75) { best = { i, k, air: q.air, at: q }; break; } } });
    let end; if (best) { const t = best.i / 60, close = best.air && this.rand() > L.drop + clamp((speed - 15) / 40, 0, .3); if (best.air && close) end = { out: 'caught', runs: 0, t, hold: .55, man: best.k }; else { const all = t + (best.air ? 1.1 : .25) + Math.hypot(best.at.x, best.at.z) / 17, runs = Math.min(3, Math.floor(all / 2.05)); end = { runs, t, hold: Math.max(.5, runs * .5), man: best.k, drop: best.air }; } path.length = best.i + 1; }
    else if (crossed >= 0) end = { runs: clean ? 6 : 4, t: crossed / 60, hold: clean ? 1.7 : 1.1, rope: true }; else end = { runs: Math.min(3, Math.floor((path.length / 60 + 1.2) / 2.05)), t: Math.min(4, path.length / 60), hold: .4 };
    if (this.mode === 'sixes') end = { ...end, runs: end.rope && end.runs === 6 ? Math.round(far) : 0 }; this.hit = { t0: this.t, path, end, far: Math.round(far), angle, el };
  }
  step(dt) {
    this.t += dt; const t = this.t;
    if (this.over) { /* nothing moves on */ } else if (this.state === 'ready' && t >= this.wait) { const b = this.bowl, human = b !== null && !this.sides[b].bot; if (human) { this.state = 'bowl'; this.wait = t + 14; this.events.push({ k: 'yours', bowl: b }); } else { this.plan = this.dream(); if (b !== null) { const l = this.level; this.level = this.sides[b].bot; this.plan = this.dream(); this.level = l; } this.state = 'run'; this.goAt = t + 1.15; this.events.push({ k: 'run', time: 1.15 }); } }
    else if (this.state === 'bowl' && t >= this.wait) this.throwBall({ power: .3 }); else if (this.state === 'run' && t >= this.goAt) this.release();
    else if (this.state === 'ball') { if (!this.d.bounced && t >= this.d.bounce) { this.d.bounced = true; this.events.push({ k: 'bounce', ...this.d.land }); } if (this.botAt && t >= this.botAt && !this.swung) { this.botAt = 0; this.swing(this.botSwing, this.botErr); } if (this.state === 'ball' && t >= this.hitAt + PITCH.window * 1.02) this.passed(); }
    else if (this.state === 'play' && t >= this.until) this.settle(this.hit.end); else if (this.state === 'dead' && t >= this.wait) this.next();
    const e = this.events; this.events = []; return e;
  }
  passed() { const v = this.d.hops[1], per = v.len / (v.b.z - v.a.z), when = v.t0 + v.len + (PITCH.stumps - PITCH.bat) * per, p = along(v, when), out = this.mode !== 'sixes' && Math.abs(p.x) < PITCH.wide + .04 && p.y < PITCH.tall; this.bowled = out ? when : 0; this.settle(out ? { out: 'bowled', runs: 0 } : { runs: 0, left: true }, out ? 1.7 : 1.1); }
  settle(e, wait = 1.35) {
    const i = this.inn[this.bat], many = this.gold ? 2 : 1, runs = (e.runs || 0) * many, all = this.mode === 'chase' ? [i, this.team] : [i], mark = e.out ? 'W' : String(this.mode === 'sixes' ? runs || '–' : runs || '•'); for (const n of all) { n.runs += runs; n.used++; if (e.out) n.lost++; n.log.push(mark); } if (e.rope) { if (e.runs >= 6) i.sixes++; else i.fours++; } if (e.runs && e.runs >= 6) i.best = Math.max(i.best, this.hit?.far || 0);
    this.state = 'dead'; this.wait = this.t + wait; this.events.push({ k: 'result', ...e, runs, gold: this.gold, bat: this.bat, bowl: this.bowl, far: this.hit?.far || 0, wanted: this.wanted, ballsLeft: this.balls - this.now.used, done: this.done() });
  }
  done() { const n = this.now, chased = this.wanted === 0; if (this.mode === 'chase') return chased || n.used >= this.balls || n.lost >= this.wickets; return n.used >= this.balls || this.mode === 'match' && (n.lost >= this.wickets || chased && this.bat === this.sides.length - 1); }
  next() {
    this.bowled = 0; if (this.mode === 'chase') { if (this.done()) return this.finish(); const last = this.team.log.at(-1); if (last === 'W' || this.team.used % 6 === 0) this.bat = (this.bat + 1) % this.sides.length; if (this.team.used % 6 === 0) this.setField(); return this.ready(last === 'W' && this.sides.length > 1); }
    if (this.done()) { if (++this.bat >= this.sides.length) { this.bat--; return this.finish(); } this.setField(); return this.ready(true); } if (this.now.used % 6 === 0) this.setField(); this.ready(false);
  }
  finish() { this.over = true; this.events.push({ k: 'over', won: this.mode === 'chase' ? this.wanted === 0 : null, left: this.balls - this.team.used, lost: this.team.lost }); }
}
