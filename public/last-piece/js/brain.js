// How the others play. Nobody here reads the answer: a player looks at the colours and knobs along a gap,
// compares them with the loose pieces one glance at a time through imperfect eyes, and tries the best match.
// Wrong pieces, slow patches of sky and lucky streaks all come out of that.
import { STEP } from './cut.js';
import { spin } from './table.js';

//   glance  seconds to look at one piece       blur   how badly colours are judged
//   hands   movement speed                     knobs  how often a wrong shape is noticed
//   forget  seconds until a failed try is forgotten    rest  chance of sitting back for a look
//   gap     seconds between one piece and the next
export const BRAINS = {
  learner: { name: 'Learner', blur: 0.06, glance: 0.24, hands: 0.72, knobs: 0.75, forget: 35, rest: 0.3, think: 1.5, gap: 3.4 },
  handy:   { name: 'Handy', blur: 0.046, glance: 0.17, hands: 0.92, knobs: 0.9, forget: 70, rest: 0.18, think: 0.95, gap: 2.3 },
  sharp:   { name: 'Sharp', blur: 0.031, glance: 0.115, hands: 1.12, knobs: 0.97, forget: 140, rest: 0.1, think: 0.55, gap: 1.5 },
  genius:  { name: 'Genius', blur: 0.017, glance: 0.065, hands: 1.35, knobs: 1, forget: 400, rest: 0.05, think: 0.28, gap: 0.75 },
  match:   { name: 'Keeps up with you', blur: 0.034, glance: 0.145, hands: 1, knobs: 0.94, forget: 90, rest: 0.14, think: 0.75, gap: 1.7 },
};

const SAMPLES = 8;

// What each side of each piece looks like. img: { data, w, h } RGBA covering the whole board.
export function study(table, img) {
  const px = (x, y) => {
    const cx = Math.max(1, Math.min(img.w - 2, Math.round((x / table.B.w) * img.w))), cy = Math.max(1, Math.min(img.h - 2, Math.round((y / table.B.h) * img.h)));
    const c = [0, 0, 0];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = ((cy + j) * img.w + cx + i) * 4; for (let n = 0; n < 3; n++) c[n] += img.data[k + n] / 2295; }
    return c;
  };
  const { cw, ch, unit } = table.die, inset = unit * 0.04;
  return table.pieces.map((p) => {
    const L = p.hx - cw / 2, T = p.hy - ch / 2, mean = [0, 0, 0];
    const sides = [0, 1, 2, 3].map((s) => {
      const out = new Float32Array(SAMPLES * 3);
      for (let i = 0; i < SAMPLES; i++) {
        const f = (i + 0.5) / SAMPLES;
        const [x, y] = s === 0 ? [L + f * cw, T + inset] : s === 1 ? [L + cw - inset, T + f * ch] : s === 2 ? [L + (1 - f) * cw, T + ch - inset] : [L + inset, T + (1 - f) * ch];
        const c = px(x, y);
        for (let n = 0; n < 3; n++) { out[i * 3 + n] = c[n]; mean[n] += c[n] / (SAMPLES * 4); }
      }
      return out;
    });
    let busy = 0;
    for (const s of sides) for (let i = 0; i < s.length; i++) busy += Math.abs(s[i] - mean[i % 3]);
    return { sides, mean, busy: busy / (SAMPLES * 12) };
  });
}

function strip(a, b) { // b runs the other way along the shared line
  let d = 0;
  for (let i = 0; i < SAMPLES; i++) { const j = SAMPLES - 1 - i; for (let n = 0; n < 3; n++) d += Math.abs(a[i * 3 + n] - b[j * 3 + n]); }
  return d / (SAMPLES * 3);
}

export class Player {
  // on: { join(player, joins), say(player, kind), grab, drop, turn, gift }
  constructor({ id, who, brain, table, seen, rand, seat, shared = true, claims = new Map(), on = {} }) {
    Object.assign(this, { id, who, brain, table, seen, rand, seat, shared, claims, on });
    const b = BRAINS[brain];
    this.b = { ...b, blur: b.blur * (who.sloppy || 1), hands: b.hands * (who.quick || 1), glance: b.glance / (who.quick || 1) };
    this.hand = { x: seat.x, y: seat.y, up: 0, out: 0 };
    this.goal = null; this.g = null; this.tried = new Map(); this.fails = new Map(); this.skip = new Map();
    this.pace = 1; this.boost = 1; this.boostLeft = 0; this.mood = rand() * 9; this.clock = 0;
    this.wrongs = 0; this.run = 0; this.lastJoin = 0; this.tries = 0; this.misses = 0;
    this.want = null; this.project = null; this.pocketed = null; this.hidOnce = false; this.region = null;
    this.script = this.life(); this.dt = 0;
  }

  update(dt, user) {
    this.user = user || null;
    if (this.boostLeft > 0 && (this.boostLeft -= dt) <= 0) this.boost = 1;
    const mood = 1 + 0.16 * Math.sin(this.mood + this.clock * 0.05) + 0.08 * Math.sin(this.clock * 0.21 + this.mood * 3);
    this.dt = dt * this.pace * this.boost * mood; this.clock += dt;
    if (this.script.next().done) this.idleOut(dt);
  }
  idleOut(dt) { this.hand.out = Math.max(0, this.hand.out - dt * 2); }
  say(kind) { this.on.say?.(this, kind); }
  gauss() { return Math.sqrt(-2 * Math.log(1 - this.rand())) * Math.cos(6.2832 * this.rand()); }

  // --- movement -------------------------------------------------------------------------------------------
  *wait(s) {
    while ((s -= this.dt) > 0) {
      if (this.goal) { // a searching hand drifts over what it is looking at
        const k = 1 - Math.exp(-this.dt * 5);
        this.hand.x += (this.goal[0] - this.hand.x) * k; this.hand.y += (this.goal[1] - this.hand.y) * k;
      }
      this.hand.out = Math.min(1, this.hand.out + this.dt * 3);
      yield;
    }
  }
  *move(x, y, stop) {
    this.goal = null;
    const h = this.hand, sx = h.x, sy = h.y, D = Math.hypot(x - sx, y - sy);
    if (D < 1) return true;
    const u = this.table.unit, T = (0.2 + 0.13 * Math.log2(1 + D / (u * 0.5))) * (this.g ? 1.3 : 1) / this.b.hands;
    const bow = (this.rand() - 0.5) * 0.24 * D, nx = -(y - sy) / D, ny = (x - sx) / D;
    for (let t = 0; t < T;) {
      t = Math.min(T, t + this.dt);
      const f = t / T, s = f * f * f * (10 - 15 * f + 6 * f * f), arc = Math.sin(Math.PI * s) * bow;
      this.reach(sx + (x - sx) * s + nx * arc, sy + (y - sy) * s + ny * arc);
      h.out = Math.min(1, h.out + this.dt * 3);
      if (stop && stop()) return false;
      if (t < T) yield;
    }
    return true;
  }
  reach(x, y) {
    if (this.g && this.g.held === this.id) { this.g.x += x - this.hand.x; this.g.y += y - this.hand.y; }
    this.hand.x = x; this.hand.y = y;
  }
  lost() { return !!this.g && this.g.held !== this.id; }
  open(g) { return !g.locked && !g.held && g.pocket == null; }

  *pick(p) {
    const g = p.g, [x, y] = this.table.pos(p);
    const ok = yield* this.move(x, y, () => p.g !== g || !this.open(g));
    if (!ok || p.g !== g || !this.open(g)) { if (g.held === 'me') { this.say('taken'); yield* this.wait(0.6); } return false; }
    const [nx, ny] = this.table.pos(p); this.hand.x = nx; this.hand.y = ny;
    this.g = g; g.held = this.id; this.table.raise(g); this.hand.up = 1; this.on.grab?.(this, g);
    yield* this.wait(0.12);
    return true;
  }
  drop() {
    const g = this.g; this.g = null; this.hand.up = 0;
    if (g && g.held === this.id) { g.held = null; g.last = this.id; g.lastAt = this.table.clock; this.table.clamp(g); this.on.drop?.(this, g); }
  }
  *putBack(home) {
    if (this.lost()) { this.g = null; this.hand.up = 0; return; }
    const u = this.table.unit;
    yield* this.move(home[0] + (this.rand() - 0.5) * u * 0.3, home[1] + (this.rand() - 0.5) * u * 0.3, () => this.lost());
    if (this.lost()) { this.g = null; this.hand.up = 0; this.say('taken'); return; }
    this.drop();
  }

  // --- what to do next ------------------------------------------------------------------------------------
  *life() {
    this.goal = [(this.seat.x + this.table.B.w / 2) / 2, (this.seat.y + this.table.B.h / 2) / 2];
    yield* this.wait(0.6 + this.rand() * 1.8);
    while (!this.table.done) {
      if (this.pocketed) {
        if (this.want?.kind === 'confess') { this.want = null; yield* this.confess(); continue; }
        if (this.table.groups.size === 1) { yield* this.reveal(); continue; }
      }
      if (this.want?.kind === 'help') { const at = this.want.at; this.want = null; yield* this.help(at); continue; }
      this.want = null;
      if (this.shouldHide()) { yield* this.hide(); continue; }
      if (this.who.helper && this.user && this.user.idle > 14 && this.rand() < 0.25) { yield* this.help(this.user.lastPiece); this.user.idle = 0; continue; }
      if (this.rand() < this.b.rest) yield* this.glanceAtBox();
      yield* this.attempt();
    }
    this.drop();
  }

  *glanceAtBox() { // sits back, looks at the lid, then leans in again
    const h = this.hand; this.goal = null;
    const T = this.b.think * (0.6 + this.rand());
    const bx = h.x + (this.seat.x - h.x) * 0.45, by = h.y + (this.seat.y - h.y) * 0.45;
    yield* this.move(bx, by); yield* this.wait(T);
  }

  mine(g) { return g.last === this.id; }
  polite(g) { // leave alone what somebody else is in the middle of
    const t = this.table;
    if (g.gift && t.clock < g.gift) return false;
    if (g.last == null || this.mine(g) || t.groups.size <= 3) return true;
    const age = t.clock - g.lastAt;
    return age > (g.last === 'me' ? (g.pieces.length > 1 ? 25 : 6) : g.pieces.length > 1 ? 14 : 2);
  }

  chooseGap() {
    const t = this.table, W = this.who, now = t.clock;
    const anchors = [];
    if (t.board.pieces.length) anchors.push(t.board);
    for (const g of t.groups) if (g.pieces.length > 1 && this.open(g) && this.polite(g)) anchors.push(g);
    if (this.project && (!t.groups.has(this.project) || !this.open(this.project))) this.project = null;
    if (this.project && this.project.pieces.length === 1) anchors.push(this.project);
    const list = [];
    for (const g of anchors) {
      const cells = new Map();
      for (const gap of t.gaps(g)) {
        const key = g.id + ':' + gap.c + ',' + gap.r;
        let e = cells.get(key);
        if (!e) cells.set(key, (e = { g, c: gap.c, r: gap.r, key, known: [] }));
        e.known.push({ p: gap.p, side: (gap.side + 2) % 4 }); // side as seen from the gap
      }
      for (const e of cells.values()) {
        if (!g.locked && t.at(e.c, e.r).g.locked) continue;
        if ((this.skip.get(e.key) || 0) > now) continue;
        const claim = this.claims.get(e.c + ',' + e.r);
        if (claim && claim.id !== this.id && claim.until > now) continue;
        const L = t.level, rim = e.c === 0 || e.r === 0 || e.c === L.cols - 1 || e.r === L.rows - 1;
        let w = e.known.length ** 1.5;
        if (rim) w *= W.edge * (e.known.some((k) => k.p.flats) ? 1 : 0.4);
        let busy = 0, mean = [0, 0, 0];
        for (const k of e.known) { const d = this.seen[k.p.id]; busy += d.busy / e.known.length; for (let n = 0; n < 3; n++) mean[n] += d.mean[n] / e.known.length; }
        w *= 0.35 + busy * 6;
        if (W.colour && this.region) { const d = Math.abs(mean[0] - this.region[0]) + Math.abs(mean[1] - this.region[1]) + Math.abs(mean[2] - this.region[2]); w *= 1 + W.colour * 9 * Math.exp(-d * 5); }
        if (g === this.project) w *= 12;
        if (this.shared && this.user?.lastPiece) {
          const d = Math.hypot(e.c - this.user.lastPiece.c, e.r - this.user.lastPiece.r);
          if (this.user.idle < 12) w *= W.helper ? (d < 1.5 ? 0.6 : d < 4 ? 3.5 : 1) : d < 1.8 ? 0.35 : 1;
        }
        list.push([w * (0.4 + this.rand()), e]);
      }
    }
    list.sort((a, b) => b[0] - a[0]);
    return list[0]?.[1] || null;
  }

  *attempt() {
    const t = this.table;
    const corners = t.board.pieces.filter((p) => p.flats === 2).length;
    if (!t.board.pieces.length || (corners < 4 && this.rand() < (this.who.edge > 3 ? 0.4 : 0.1))) { if (yield* this.corner()) return; }
    // Builders start a lump of their own from a piece with plenty going on in it.
    if (!this.project && this.rand() < this.who.build && t.groups.size > t.total * 0.25) {
      const c = [...t.groups].filter((g) => g.pieces.length === 1 && this.open(g) && this.polite(g) && !g.pieces[0].flats);
      c.sort((a, b) => this.seen[b.pieces[0].id].busy - this.seen[a.pieces[0].id].busy);
      this.project = c[Math.floor(this.rand() * Math.min(5, c.length))] || null;
      if (this.project) this.project.last = this.id;
    }
    if (this.project && this.project.pieces.length > 5 + this.id) this.project = null;
    yield* this.wait(this.b.gap * (0.5 + this.rand()));
    if (this.who.colour && (!this.region || this.rand() < 0.07)) { const g = [...t.groups]; this.region = this.seen[g[Math.floor(this.rand() * g.length)].pieces[0].id].mean; }

    const gap = this.chooseGap();
    if (!gap) { this.skip.clear(); yield* this.wait(0.5 + this.rand() * 0.6); return; }
    const cell = gap.c + ',' + gap.r;
    this.claims.set(cell, { id: this.id, until: t.clock + 14 });
    const best = yield* this.search(gap);
    if (best && t.at(gap.c, gap.r).g !== gap.g) yield* this.tryOut(best, gap);
    else { this.skip.set(gap.key, t.clock + 5 + this.rand() * 9); this.fails.set(gap.key, (this.fails.get(gap.key) || 0) + 1); }
    if (this.claims.get(cell)?.id === this.id) this.claims.delete(cell);
    if (this.rand() < this.who.hop) this.skip.set(gap.key, t.clock + 6);
  }

  // Looks through the loose pieces for the one that belongs in the gap.
  *search(gap) {
    const t = this.table, L = t.level;
    const flat = [gap.r === 0, gap.c === L.cols - 1, gap.r === L.rows - 1, gap.c === 0];
    const need = flat.filter(Boolean).length;
    const pool = [];
    for (const g of t.groups) {
      if (g === gap.g || !this.open(g) || !this.polite(g)) continue;
      for (const p of g.pieces) if (p.flats === need) { const [x, y] = t.pos(p); pool.push({ p, x, y, d: Math.hypot(x - this.hand.x, y - this.hand.y) * (0.5 + this.rand()) }); }
    }
    if (!pool.length) { yield* this.wait(0.4); return null; }
    pool.sort((a, b) => a.d - b.d);
    const sure = 0.05 + this.b.blur * 0.4, accept = 0.13 + this.b.blur * 2 + (this.fails.get(gap.key) || 0) * 0.06, turns = L.turn ? [0, 1, 2, 3] : [0];
    let best = null, n = 0;
    for (const { p, x, y } of pool) {
      if (n++ % 3 === 0) this.goal = [x, y];
      yield* this.wait(this.b.glance * (0.5 + this.rand()) * (L.turn ? 1.25 : 1));
      if (!this.open(p.g)) continue;
      for (const k of turns) {
        if (need && [0, 1, 2, 3].some((s) => flat[s] !== (p.sides[(s - k + 4) % 4] === 0))) continue;
        const again = this.tried.get(gap.key + '|' + p.id + '|' + k);
        if (again && again > t.clock) continue;
        const s = this.judge(gap, p, k);
        if (!best || s < best.s) best = { p, k, s };
      }
      if (best && best.s < sure) break;
      if (t.at(gap.c, gap.r).g === gap.g) return null;
    }
    return best && best.s < accept ? best : null;
  }

  judge(gap, p, k) {
    let d = 0;
    for (const { p: n, side } of gap.known) {
      const mine = (side - k + 4) % 4, theirs = (side + 2) % 4;
      d += strip(this.seen[n.id].sides[theirs], this.seen[p.id].sides[mine]);
      if (n.sides[theirs] + p.sides[mine] !== 0 && this.rand() < this.b.knobs) d += 0.6;
      const a = n.shape[theirs], b = p.shape[mine];
      if (a && b) d += (Math.abs(a[0] - b[0]) + Math.abs(a[2] - b[2]) + Math.abs(a[1] - b[1])) * 1.5 * this.b.knobs;
    }
    const c = gap.known.length;
    if (k) d += c * 0.16 * this.b.knobs; // which way up a scene goes is usually plain to see
    return Math.max(0, d / c + (this.gauss() * this.b.blur) / Math.sqrt(c));
  }

  spot(gap) { const { cw, ch } = this.table.die, [x, y] = spin((gap.c + 0.5) * cw, (gap.r + 0.5) * ch, gap.g.q); return [x + gap.g.x, y + gap.g.y]; }

  *tryOut({ p, k }, gap) {
    const t = this.table, from = t.pos(p), alive = () => gap.g.locked || t.groups.has(gap.g), full = () => !alive() || t.at(gap.c, gap.r).g === gap.g;
    if (!(yield* this.pick(p))) return;
    this.tries++;
    for (let left = (gap.g.q + k - this.g.q + 8) % 4; left > 0;) {
      const dir = left === 3 ? -1 : 1; t.turn(this.g, this.hand.x, this.hand.y, dir); this.on.turn?.(this, this.g, dir);
      left -= dir === -1 ? 3 : 1; yield* this.wait(0.2);
      if (this.lost()) break;
    }
    const [x, y] = this.spot(gap), miss = t.unit * 0.12;
    const blocked = () => this.lost() || full() || (gap.g.held && gap.g.held !== this.id);
    yield* this.move(x + (this.rand() - 0.5) * miss, y + (this.rand() - 0.5) * miss, blocked);
    if (this.lost()) { this.g = null; this.hand.up = 0; this.say('taken'); yield* this.wait(0.5); return; }
    if (blocked()) { if (full()) this.say('beaten'); yield* this.wait(0.35); yield* this.putBack(from); return; }

    if (p === t.at(gap.c, gap.r) && k === 0) {
      yield* this.wait(0.08 + this.rand() * 0.2);
      if (this.lost() || blocked()) { yield* this.putBack(from); return; }
      const [tx, ty] = this.spot(gap), g = this.g; this.reach(tx, ty);
      t.put(g, p, tx, ty, gap.g.q); this.g = null; this.hand.up = 0;
      const joins = t.settle(g, this.id);
      this.wrongs = 0; this.run = this.clock - this.lastJoin < 9 ? this.run + 1 : 1; this.lastJoin = this.clock;
      this.on.join?.(this, joins, p);
      if (this.run === 3) this.say('streak');
      yield* this.wait(0.15 + this.rand() * 0.25);
      return;
    }
    // It does not go in. Jiggle it, give up, put it back.
    this.misses++; this.wrongs++; this.run = 0;
    this.tried.set(gap.key + '|' + p.id + '|' + k, t.clock + this.b.forget * (0.6 + this.rand()));
    const fuss = 1 + Math.floor(this.rand() * 2 + (this.b.blur > 0.045 ? 1 : 0));
    for (let i = 0; i < fuss && !this.lost(); i++) {
      yield* this.move(x + (this.rand() - 0.5) * t.unit * 0.16, y + (this.rand() - 0.5) * t.unit * 0.16, () => this.lost());
      yield* this.wait(0.12);
    }
    if (this.wrongs === 2) this.say('wrong');
    yield* this.wait(this.b.think * 0.3);
    yield* this.putBack(from);
  }

  *corner() {
    const t = this.table;
    const c = [...t.groups].flatMap((g) => (this.open(g) && this.polite(g) ? g.pieces.filter((p) => p.flats === 2) : [])).filter((p) => !(this.claims.get(p.c + ',' + p.r)?.until > t.clock));
    if (!c.length) return false;
    const p = c[Math.floor(this.rand() * c.length)], from = t.pos(p);
    this.claims.set(p.c + ',' + p.r, { id: this.id, until: t.clock + 14 });
    this.goal = from; yield* this.wait(this.b.think * (0.7 + this.rand()));
    if (!this.open(p.g) || !(yield* this.pick(p))) return true;
    while (this.g && !this.lost() && this.g.q !== 0) { const dir = this.g.q === 3 ? 1 : -1; t.turn(this.g, this.hand.x, this.hand.y, dir); this.on.turn?.(this, this.g, dir); yield* this.wait(0.2); }
    if (!this.lost()) yield* this.move(p.hx, p.hy, () => this.lost());
    if (this.lost()) { this.g = null; this.hand.up = 0; this.say('taken'); return true; }
    const g = this.g; t.put(g, p, p.hx, p.hy, 0); this.g = null; this.hand.up = 0; this.lastJoin = this.clock;
    const joins = t.settle(g, this.id); this.on.join?.(this, joins, p);
    yield* this.wait(0.3);
    return true;
  }

  // --- company --------------------------------------------------------------------------------------------
  *help(near) { // finds a piece that goes with your last one and slides it over to you
    const t = this.table;
    const around = near ? [near, ...near.g.pieces.filter((p) => Math.abs(p.c - near.c) + Math.abs(p.r - near.r) < 5)] : t.board.pieces;
    let hit = null;
    for (const p of around) { for (let s = 0; s < 4 && !hit; s++) { const n = t.beside(p, s); if (n && n.g !== p.g && n.g.pieces.length === 1 && this.open(n.g)) hit = { p, n, s }; } if (hit) break; }
    if (!hit) { this.say('idle'); return false; }
    this.goal = t.pos(hit.n); yield* this.wait(this.b.think + this.b.glance * 6);
    if (!this.open(hit.n.g) || !(yield* this.pick(hit.n))) return false;
    while (!this.lost() && this.g.q !== hit.p.g.q) { t.turn(this.g, this.hand.x, this.hand.y, 1); this.on.turn?.(this, this.g, 1); yield* this.wait(0.2); }
    const [ax, ay] = t.pos(hit.p), [dx, dy] = spin(STEP[hit.s][0], STEP[hit.s][1], hit.p.g.q), u = t.unit;
    if (!this.lost()) yield* this.move(ax + dx * u * 1.75, ay + dy * u * 1.75, () => this.lost());
    if (this.lost()) { this.g = null; this.hand.up = 0; return false; }
    this.g.gift = t.clock + 30; const g = this.g; this.drop(); g.last = 'me';
    this.on.gift?.(this, hit.n); this.say('gift');
    yield* this.wait(0.8); yield* this.glanceAtBox();
    return true;
  }

  shouldHide() {
    const t = this.table, f = t.joins / t.total;
    return this.shared && this.user && this.who.pocket && !this.hidOnce && f > 0.4 && f < 0.8 && t.total > 20 && this.rand() < 0.3;
  }
  *hide() {
    const t = this.table;
    const c = [...t.groups].filter((g) => g.pieces.length === 1 && this.open(g) && this.polite(g) && !g.pieces[0].flats);
    if (!c.length) return;
    this.hidOnce = true;
    const p = c[Math.floor(this.rand() * c.length)].pieces[0];
    if (!(yield* this.pick(p))) return;
    yield* this.move(this.seat.x, this.seat.y, () => this.lost());
    if (this.lost()) { this.g = null; this.hand.up = 0; this.say('taken'); return; }
    this.g.pocket = this.id; this.g.held = null; this.pocketed = this.g; this.g = null; this.hand.up = 0; t.version++;
    yield* this.wait(1);
  }
  takeOut() {
    const g = this.pocketed; this.pocketed = null; g.pocket = null; this.table.raise(g);
    this.hand.x = this.seat.x; this.hand.y = this.seat.y; this.table.put(g, g.pieces[0], this.hand.x, this.hand.y);
    this.g = g; g.held = this.id; this.hand.up = 1; this.table.version++;
    return g.pieces[0];
  }
  *confess() {
    this.say('caught');
    this.takeOut();
    const [s] = this.table.places(1, this.rand);
    yield* this.move(s[0], s[1], () => this.lost());
    if (this.lost()) { this.g = null; this.hand.up = 0; return; }
    this.g.last = null; const g = this.g; this.drop(); g.last = 'me'; yield* this.wait(0.6);
  }
  *reveal() {
    for (let s = 5; s > 0 && !this.want; s -= this.dt) yield;
    if (this.want?.kind === 'confess') return;
    this.say('reveal'); yield* this.wait(0.8);
    const p = this.takeOut(), t = this.table;
    while (this.g.q !== 0) { t.turn(this.g, this.hand.x, this.hand.y, 1); }
    yield* this.move(p.hx, p.hy, () => this.lost());
    if (this.lost()) { this.g = null; this.hand.up = 0; return; }
    const g = this.g; t.put(g, p, p.hx, p.hy, 0); this.g = null; this.hand.up = 0;
    const joins = t.settle(g, this.id); this.on.join?.(this, joins, p);
  }
}
