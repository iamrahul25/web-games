// Fruit slice rules: what is thrown, what a blade hits, points, lives, levels. The view is 6 units high, y up, 0 in the middle.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, STEP = 1 / 120;
export const H = 3.25; // half the height of the view
// r: size, k: shape for cut.js, juice: colour of the splash.
export const FRUIT = {
  melon: { name: 'watermelon', r: .82, k: [.9, 1.2, 0, 1, 0, 1], juice: '#ff4a4f' }, orange: { name: 'orange', r: .59, k: [1, .97, .05, 14, .03, 14], juice: '#ff9a1f' }, lemon: { name: 'lemon', r: .51, k: [.88, 1.08, -.16, 26, -.12, 30], juice: '#ffe14a' }, lime: { name: 'lime', r: .48, k: [.92, 1.04, -.1, 30, -.08, 30], juice: '#a8e23c' },
  apple: { name: 'apple', r: .59, k: [1.04, 1, .3, 9, .18, 12, .025], juice: '#fff0b8' }, pear: { name: 'pear', r: .62, k: [.86, .92, -.55, 2.6, .1, 12], juice: '#e9f2a0' }, peach: { name: 'peach', r: .57, k: [1.02, .98, .2, 14, 0, 1], juice: '#ffb347' }, plum: { name: 'plum', r: .48, k: [.94, 1.05, .12, 18, 0, 1], juice: '#e2588e' },
  kiwi: { name: 'kiwi', r: .49, k: [.9, 1.12, 0, 1, 0, 1], juice: '#8fd43a' }, straw: { name: 'strawberry', r: .48, k: [1.02, .84, .06, 8, -.5, 2.6], juice: '#ff3d52' }, pine: { name: 'pineapple', r: .75, k: [.82, 1.16, .08, 6, .08, 6], juice: '#ffd83d' }, dragon: { name: 'dragon fruit', r: .64, k: [.92, 1.14, -.12, 9, .04, 9], juice: '#ff4fa3' },
  coco: { name: 'coconut', r: .63, k: [1, 1.03, 0, 1, 0, 1], juice: '#f4fbff', hard: 2 },
  ice: { name: 'ice melon', r: .64, k: [.95, 1.08, 0, 1, 0, 1], juice: '#8fe4ff', power: 'slow' }, gold: { name: 'golden apple', r: .57, k: [1.04, 1, .3, 9, .18, 12, .025], juice: '#ffc62e', power: 'double' }, chilli: { name: 'chilli', r: .57, k: [.5, 1.2, .04, 5, -.5, 5], juice: '#ff5a1f', power: 'storm' },
};
const ALL = ['melon', 'orange', 'lemon', 'lime', 'apple', 'pear', 'peach', 'plum', 'kiwi', 'straw', 'pine', 'dragon', 'coco'];
export const POWER = { slow: { name: 'Ice melon', sub: 'Everything slows down', secs: 5 }, double: { name: 'Golden apple', sub: 'Double points', secs: 7 }, storm: { name: 'Chilli', sub: 'Fruit storm', secs: 4.5 } };

// goal kinds: slice (whole fruit), cuts (every cut counts), combo, only (one kind of fruit), clean (through the middle), giant (hits on one huge melon before time runs out)
const L = (name, goal, n, throws, fruits, more = {}) => ({ name, goal, n, throws, fruits, bombs: 0, wave: [1, 3], gap: 1.05, ...more });
export const LEVELS = [
  L('First cuts', 'slice', 10, 18, ['apple', 'orange'], { wave: [1, 2], gap: 1.2 }), L('Citrus stall', 'slice', 15, 24, ['orange', 'lemon', 'lime']), L('And again', 'cuts', 30, 24, ['melon', 'pear'], { wave: [1, 2], gap: 1.3 }), L('Mind the bombs', 'slice', 16, 26, ['apple', 'peach', 'kiwi'], { bombs: .28 }), L('Three in one', 'combo', 3, 44, ['orange', 'apple', 'plum'], { wave: [3, 5], gap: 1.5 }),
  L('Kiwis only', 'only', 10, 40, ['kiwi', 'lemon', 'orange'], { only: 'kiwi', gap: .95 }), L('From both sides', 'slice', 20, 32, ['melon', 'lime', 'apple'], { sides: 1, bombs: .1 }), L('Dead center', 'clean', 8, 40, ['melon', 'orange', 'coco'], { wave: [1, 2], gap: 1 }), L('Rush hour', 'slice', 34, 52, ALL.slice(0, 8), { wave: [2, 4], gap: .85, bombs: .2 }), L('The big melon', 'giant', 24, 0, ['melon'], { secs: 16 }),
  L('Fruit salad', 'cuts', 62, 44, ['straw', 'kiwi', 'pine', 'melon'], { wave: [2, 3] }), L('Open window', 'slice', 24, 38, ['peach', 'pear', 'straw'], { wind: 1.5, bombs: .15 }), L('Strawberries only', 'only', 14, 56, ['straw', 'apple', 'plum'], { only: 'straw', wave: [2, 3], bombs: .12 }), L('Slow kitchen', 'combo', 4, 56, ['orange', 'kiwi', 'dragon', 'peach'], { wave: [3, 5], gap: 1.7, float: .5 }), L('Tough nuts', 'slice', 16, 30, ['coco', 'coco', 'pine'], { wave: [1, 2], gap: 1.1 }),
  L('Double trouble', 'slice', 28, 46, ['melon', 'lemon', 'plum', 'pear'], { wave: [2, 3], bombs: .5 }), L('Clean plates', 'clean', 14, 60, ['dragon', 'melon', 'pine', 'orange'], { wave: [1, 3] }), L('Dragon fruit only', 'only', 14, 60, ['dragon', 'straw', 'plum', 'peach'], { only: 'dragon', wave: [2, 3], sides: .5, bombs: .15 }), L('Full steam', 'slice', 54, 78, ALL, { wave: [3, 5], gap: .9, bombs: .25 }), L('A bigger melon', 'giant', 38, 0, ['melon'], { secs: 21, bombs: .3 }),
  L('Lights out', 'slice', 24, 40, ['orange', 'lemon', 'peach', 'dragon'], { dark: true }), L('Crosswind', 'combo', 5, 78, ['apple', 'lime', 'kiwi', 'plum'], { wave: [3, 6], gap: 1.45, wind: 1.8 }), L('Plums in the dark', 'only', 14, 60, ['plum', 'lemon', 'peach'], { only: 'plum', dark: true, wave: [2, 3] }), L('Floating', 'cuts', 115, 72, ['melon', 'pine', 'dragon', 'straw'], { float: .45, wave: [2, 4], gap: 1.3 }), L('Bomb disposal', 'slice', 34, 56, ['melon', 'apple', 'orange', 'coco'], { wave: [2, 3], bombs: .75 }),
  L('Split hairs', 'clean', 20, 84, ['lime', 'plum', 'kiwi', 'straw'], { wave: [2, 3] }), L('Coconut shy', 'slice', 18, 46, ['coco'], { sides: 1, bombs: .25, wave: [1, 3] }), L('Midnight feast', 'slice', 80, 112, ALL, { dark: true, wave: [3, 6], gap: .95, bombs: .2 }), L('Everything at once', 'cuts', 165, 92, ALL, { wave: [3, 5], gap: 1.1, bombs: .35, sides: .4, wind: 1 }), L('The biggest melon', 'giant', 52, 0, ['melon'], { secs: 26, bombs: .5 }),
];
export const goalText = (l, n = l.n) => ({ slice: `Slice ${n} fruit`, cuts: `Make ${n} cuts, pieces count too`, combo: `Slice three or more in one swipe, ${n} times`, only: `Slice ${n} ${FRUIT[l.only]?.name.replace(/y$/, 'ie')}s and nothing else`, clean: `Cut ${n} fruit through the middle`, giant: `Hit the melon ${n} times in ${l.secs} seconds` })[l.goal].replace('dragon fruits', 'dragon fruit');
const FAST = 5.5;

export class Slicer {
  constructor({ mode = 'time', level = 1, players = 1, secs = 60, rand = Math.random, W = 5.4 }) {
    this.mode = mode; this.rand = rand; this.W = W; this.team = mode === 'levels' || mode === 'endless'; this.n = players; this.t = 0; this.left = secs; this.secs = secs; this.items = []; this.queue = []; this.events = []; this.ids = 0; this.rate = 1; this.stop = 0; this.over = false; this.thrown = 0; this.wait = .5; this.acc = 0; this.power = {}; this.specials = 9; this.gust = 0; this.giant = null;
    this.blades = Array.from({ length: players }, () => ({ x: 0, y: 0, v: 0, dx: 1, dy: 0, log: [], swipe: 0, live: false, combo: 0, last: -9, out: 0, pts: 0, cuts: 0, fruit: 0, bombs: 0, best: 0, hit: new Map() }));
    if (mode === 'levels') { const l = LEVELS[level - 1], m = 1 + .35 * (players - 1); this.level = { ...l, n: Math.round(l.n * m), throws: Math.round(l.throws * m), gap: l.gap / (1 + .22 * (players - 1)) }; this.done = 0; this.left = l.secs || Infinity; }
    this.lives = this.max = mode === 'endless' ? 5 : this.team ? 3 : Infinity; this.g = 6.4 * (this.level?.float ?? (mode === 'calm' ? .75 : 1)); if (this.level?.goal === 'giant') this.bigOne(this.level.n);
  }
  emit(k, o) { this.events.push({ k, ...o }); }
  get heat() { return this.mode === 'endless' ? Math.min(1, this.t / 100) : this.mode === 'time' ? 1 - Math.max(0, this.left) / this.secs : this.mode === 'calm' ? .25 : .4; }
  step(dt) { this.stop = Math.max(0, this.stop - dt); const slow = this.power.slow > 0 ? .5 : 1, want = this.stop ? .06 : slow; this.rate += (want - this.rate) * (this.stop ? 1 : Math.min(1, dt * 7)); this.acc = Math.min(.1, this.acc + dt * this.rate); while (this.acc >= STEP) { this.acc -= STEP; this.tick(STEP); } if (!this.over) this.real(dt); const e = this.events; this.events = []; return e; }
  /** Real-time bookkeeping: clocks, combos, winning and losing. */
  real(dt) {
    this.t += dt; for (const p in this.power) this.power[p] = Math.max(0, this.power[p] - dt);
    this.blades.forEach((b, i) => { b.out = Math.max(0, b.out - dt); if (b.combo && this.t - b.last > .3) this.endCombo(b, i); });
    if (this.left !== Infinity) { this.left -= dt; if (this.left <= 0) { if (this.mode === 'time' && !this.giant && !this.finale) { this.finale = true; this.bigOne(Infinity); this.left = 6; this.emit('finale', {}); return; } if (this.giant) this.pop(); return this.finish(this.mode !== 'levels'); } }
    if (this.level && this.level.goal !== 'giant') { if (this.done >= this.level.n) return this.finish(true); if (this.thrown >= this.level.throws && !this.queue.length && !this.items.some(o => o.whole && !o.bomb)) { this.blades.forEach((b, i) => b.combo && this.endCombo(b, i)); this.finish(this.done >= this.level.n); } }
  }
  finish(won) { if (this.over) return; this.over = true; this.queue = []; const l = this.level, spare = l ? l.goal === 'giant' ? this.left / l.secs : 1 - this.thrown / l.throws : 0; this.emit('over', { won, stars: won ? 1 + (this.lives === 3) + (spare > .08) : 0 }); }

  // ---- throwing ----
  tick(dt) {
    if (!this.over && !this.finale) this.toss(dt); if (this.level?.wind) this.gust = Math.sin(this.t * .7) * this.level.wind;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const o = this.items[i]; o.age += dt; if (o.giant) { o.x = Math.sin(this.t * .9) * .5; o.y += ((this.finale || this.level ? .1 : 0) - o.y) * Math.min(1, dt * 5); o.wob *= Math.exp(-dt * 6); continue; }
      o.vy -= this.g * dt; o.vx += this.gust * dt * (o.whole ? 1 : .6); o.x += o.vx * dt; o.y += o.vy * dt; const wall = this.W - o.r * .4; if (o.whole && Math.abs(o.x) > wall && o.x * o.vx > 0 && o.age > .5) o.vx *= -.6;
      if (o.y < -H - 1.1 && o.vy < 0) { this.items.splice(i, 1); this.emit('gone', { item: o }); if (o.whole && !o.bomb && !this.over) { this.emit('drop', { item: o }); if (this.mode === 'endless') this.hurt(null, o); } }
    }
  }
  throwOne(kind, o = {}) { const bomb = kind === 'bomb', r = bomb ? .5 : FRUIT[kind].r, side = o.side || 0, high = H - .35 - this.rand() * 2.1, x = side ? side * (this.W + .7) : o.x ?? (this.rand() * 2 - 1) * this.W * .72, y = side ? -1.4 - this.rand() * .8 : -H - .9, vy = Math.sqrt(2 * this.g * Math.max(.6, high - y)), up = vy / this.g, vx = side ? -side * (this.W * (.9 + this.rand() * .7)) / (up * 1.6) : o.vx ?? (-x * (.25 + this.rand() * .5) + (this.rand() - .5) * 1.6) / (2 * up);
    const it = { id: ++this.ids, kind, bomb, whole: true, depth: 0, x, y, vx, vy, r, age: 0, hp: bomb ? 1 : FRUIT[kind].hard || 1 }; this.items.push(it); if (!bomb && !FRUIT[kind].power) this.thrown++; this.emit('throw', { item: it }); return it; }
  toss(dt) {
    for (let i = this.queue.length - 1; i >= 0; i--) { const q = this.queue[i]; q.at -= dt; if (q.at <= 0) { this.queue.splice(i, 1); this.throwOne(q.kind, q); } }
    const l = this.level, h = this.heat, r = this.rand, giant = !!this.giant, storm = this.power.storm > 0, m = 1 + .4 * (this.n - 1); this.wait -= dt; this.specials -= dt; if (this.wait > 0) return; if (l && !giant && this.thrown + this.queue.length >= l.throws) return;
    const bombs = this.mode === 'calm' || storm ? 0 : l ? l.bombs : this.mode === 'endless' ? .1 + h * .5 : .22 + h * .22;
    if (giant) { this.wait = 1.6; if (r() < bombs) this.throwOne('bomb', { side: r() < .5 ? 1 : -1 }); return; }
    const list = l ? l.fruits : ALL.slice(0, this.mode === 'endless' ? 5 + Math.floor(h * 8) : 13), lo = l ? l.wave[0] : 1 + Math.floor(h * 1.6), hi = l ? l.wave[1] : 2 + Math.round(h * 3); let n = lo + Math.floor(r() * (hi - lo + 1)); if (!l) n = Math.max(1, Math.round(n * (m * .5 + .5))); if (storm) n = 3; if (l) n = Math.min(n, l.throws - this.thrown - this.queue.length);
    const pick = () => l?.only ? (r() < .42 ? l.only : list[1 + Math.floor(r() * (list.length - 1))]) : list[Math.floor(r() * list.length)], sides = l ? l.sides || 0 : h > .45 ? .3 : 0, way = r(), mid = (r() * 2 - 1) * this.W * .35;
    for (let i = 0; i < n; i++) { const q = { kind: pick(), at: 0 }; if (r() < sides || storm) { q.side = storm ? (i % 2 ? 1 : -1) : r() < .5 ? 1 : -1; q.at = i * .12; } else if (way < .45 && n > 1) { q.x = clamp(mid + (i - (n - 1) / 2) * 1.05, -this.W * .85, this.W * .85); q.vx = -mid * .12 + (i - (n - 1) / 2) * .12; q.at = i * .03; } else q.at = i * (way < .75 ? .16 : .32); this.queue.push(q); }
    if (r() < bombs) this.queue.push({ kind: 'bomb', at: .1 + r() * .5 }); if (r() < bombs - .5) this.queue.push({ kind: 'bomb', at: .3 + r() * .5 });
    if ((this.mode === 'time' || this.mode === 'endless') && this.specials <= 0) { this.specials = 9 + r() * 5; this.queue.push({ kind: ['ice', 'gold', 'chilli'][Math.floor(r() * 3)], at: .4 }); }
    this.wait = storm ? .28 : (l ? l.gap : this.mode === 'calm' ? 1.25 : 1.35 - h * .5) * (.75 + r() * .5) + n * (l ? .12 : .1) / (l ? 1 : m);
  }
  bigOne(hp) { const o = { id: ++this.ids, kind: 'melon', giant: true, whole: true, depth: 0, x: 0, y: -H - 2, vx: 0, vy: 0, r: 1.7, age: 0, hp, wob: 0, hits: 0 }; this.giant = o; this.items = this.items.filter(q => !q.whole || (this.emit('gone', { item: q }), false)); this.queue = []; this.items.push(o); this.emit('throw', { item: o }); }

  // ---- blades ----
  /** Moves player i's blade. live is false while a thumb is lifted. */
  blade(i, x, y, dt, live = true) {
    const b = this.blades[i], t = b.time = (b.time || 0) + dt; if (!live || !b.live) { b.log = live ? [[t, x, y]] : []; b.live = live; b.x = x; b.y = y; b.v = 0; return; }
    const ox = b.x, oy = b.y; b.x = x; b.y = y; b.log.push([t, x, y]); while (b.log.length > 2 && b.log[0][0] < t - .05) b.log.shift(); const [t0, x0, y0] = b.log[0], dx = x - x0, dy = y - y0, d = Math.hypot(dx, dy), was = b.v; b.v = d / Math.max(.008, t - t0);
    if (b.v < FAST) { if (was >= FAST) b.calm = t; return; } const ux = dx / d, uy = dy / d; if (was < FAST && t - (b.calm ?? -1) > .05 || ux * b.dx + uy * b.dy < -.2) { b.swipe++; this.emit('swipe', { who: i, v: b.v }); } b.dx = ux; b.dy = uy; if (this.over || b.out > 0) return;
    for (const o of [...this.items]) {
      const sx = x - ox, sy = y - oy, q = clamp(((o.x - ox) * sx + (o.y - oy) * sy) / (sx * sx + sy * sy || 1), 0, 1), px = ox + sx * q - o.x, py = oy + sy * q - o.y, reach = o.r * (o.bomb ? .74 : o.whole ? .98 : 1.05); if (px * px + py * py > reach * reach || !this.items.includes(o)) continue;
      if (o.dust || !o.whole && o.age < .1) continue; if (o.y < -H - .1) continue; if ((o.giant || o.hard) && t - (b.hit.get(o.id) ?? -1) < .13) continue; b.hit.set(o.id, t); this.strike(b, i, o, ux, uy, clamp(-(px * -uy + py * ux), -o.r * .8, o.r * .8)); if (this.over || b.out > 0) return;
    }
  }
  /** off: how far the cut passes from the middle, along the cut's normal (-uy, ux). */
  strike(b, i, o, ux, uy, off) {
    const at = { who: i, item: o, x: o.x, y: o.y, dx: ux, dy: uy }, times = this.power.double > 0 ? 2 : 1;
    if (o.bomb) { this.items.splice(this.items.indexOf(o), 1); b.bombs++; b.combo = 0; this.emit('bomb', at); for (const q of this.items) if (!q.giant) { const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy) || 1, f = 5 / (1 + d); q.vx += dx / d * f; q.vy += dy / d * f + .8; } this.stop = .09; if (this.team) { b.out = .7; this.hurt(i, o); } else { const lost = Math.min(b.pts, 25); b.pts -= lost; b.out = 1.6; this.emit('lose', { ...at, pts: lost }); } return; }
    if (o.giant) { o.hits++; o.wob = Math.min(1, o.wob + .5); b.cuts++; const pts = 5 * times; b.pts += pts; this.emit('hit', { ...at, pts, off }); if (this.level?.goal === 'giant') { this.done++; if (this.done >= this.level.n) { this.pop(); this.finish(true); } } return; }
    if (--o.hp > 0) { o.hard = true; o.vy = Math.max(o.vy, 1.6); o.vx += ux * .8; this.emit('crack', at); this.stop = .02; return; }
    const whole = o.whole, F = FRUIT[o.kind], clean = whole && Math.abs(off) < o.r * .16; this.items.splice(this.items.indexOf(o), 1); b.cuts++; const nx = -uy, ny = ux, room = this.split?.(o, nx, ny, off) || [1, -1].map(s => { const big = clamp(.5 - s * off / o.r * .6, .12, .88); return { dx: nx * s * o.r * .38, dy: ny * s * o.r * .38, r: o.r * Math.cbrt(big) * .98 }; }), parts = [];
    room.forEach((q, s) => { if (!q) return; const k = s ? -1 : 1, kick = whole ? 1.25 : 1.5, p = { ...o, id: ++this.ids, whole: false, depth: o.depth + 1, x: o.x + q.dx, y: o.y + q.dy, r: q.r, view: q.view, vx: o.vx * .7 + nx * k * kick + ux * .7, vy: Math.max(o.vy * .6, -1) + ny * k * kick + uy * .7 + .9, age: 0, hp: 1, hard: false }; parts.push(p); if (p.depth < 5 && p.r > .15 && this.items.length < 90) this.items.push(p); else { p.age = 99; p.dust = true; this.items.push(p); } });
    let pts = 0; if (whole) { b.fruit++; b.combo = this.t - b.last < .3 && b.on === b.swipe ? b.combo + 1 : 1; b.on = b.swipe; b.last = this.t; pts = F.power ? 15 : clean ? 15 : 10; if (F.power) { this.power[F.power] = POWER[F.power].secs; this.emit('power', { ...at, id: F.power }); } } else pts = o.depth > 2 ? 2 : 4; pts *= times; b.pts += pts;
    this.emit('cut', { ...at, parts, off, clean, whole, pts, combo: b.combo, depth: o.depth }); if (whole && (clean || o.r > .6)) this.stop = .028; const l = this.level; if (!l) { if (this.mode === 'endless' && whole && this.blades.reduce((s, q) => s + q.fruit, 0) % 40 === 0 && this.lives < this.max) { this.lives++; this.emit('life', { d: 1 }); } return; }
    if (l.goal === 'cuts' || l.goal === 'slice' && whole || l.goal === 'clean' && clean) this.done++; if (l.goal === 'only' && whole) { if (o.kind === l.only) this.done++; else { this.emit('wrong', at); this.hurt(i, o); } }
  }
  endCombo(b, i) { const n = b.combo; b.combo = 0; if (n < 3) return; b.best = Math.max(b.best, n); const pts = n * 5 * (this.power.double > 0 ? 2 : 1); b.pts += pts; if (this.level?.goal === 'combo') this.done++; this.emit('combo', { who: i, n, pts, x: b.x, y: b.y }); }
  hurt(i, o) { if (this.over) return; this.lives--; this.emit('life', { d: -1, who: i, x: o.x, y: Math.max(-H + .6, o.y) }); if (this.lives <= 0) this.finish(false); }
  /** The giant comes apart. */
  pop() { const o = this.giant; if (!o) return; this.giant = null; this.items.splice(this.items.indexOf(o), 1); this.emit('burst', { item: o }); }
}

// ---- bots with a blade ----
export const CHOP = { easy: { v: 11, rest: .95, slop: .5, care: .25 }, medium: { v: 17, rest: .5, slop: .26, care: .8 }, hard: { v: 25, rest: .22, slop: .1, care: 1 } };
/** Moves bot blade i: picks something worth cutting, winds up beside it, slashes through, rests. */
export function chop(m, sim, i, level, dt) {
  const C = CHOP[level], r = sim.rand, b = sim.blades[i]; m.x ??= 0; m.y ??= 0; m.rest = (m.rest ?? r() * C.rest) - dt; const only = sim.level?.only;
  if (!m.go) {
    if (m.rest <= 0) {
      const near = o => sim.items.some(q => q !== o && (q.bomb || only && q.whole && q.kind !== only) && Math.hypot(q.x + q.vx * .12 - o.x, q.y + q.vy * .12 - o.y) < 1.5), good = sim.items.filter(o => !o.bomb && !o.dust && o.y > -H + .5 && o.r > .22 && Math.abs(o.x) < sim.W && (!only || !o.whole || o.kind === only) && (r() > C.care || !near(o)));
      if (good.length) { const o = good.map(o => ({ o, s: (o.whole ? 3 : sim.level?.goal === 'cuts' ? 2 : .5) * (.6 + r()) / (1 + Math.hypot(o.x - m.x, o.y - m.y) * .4) })).sort((a, c) => c.s - a.s)[0].o, mate = good.filter(q => q !== o && q.whole).sort((a, c) => Math.hypot(a.x - o.x, a.y - o.y) - Math.hypot(c.x - o.x, c.y - o.y))[0], a = mate && r() < C.care ? Math.atan2(mate.y - o.y, mate.x - o.x) : r() * 6.28, L = o.r + .75 + (mate ? Math.min(2.2, Math.hypot(mate.x - o.x, mate.y - o.y)) : 0), err = (r() + r() - 1) * C.slop, lead = .1 + (o.r + .7) / C.v, cx = o.x + o.vx * lead - Math.sin(a) * err, cy = o.y + (o.vy - sim.g * lead / 2) * (o.giant ? 0 : lead) + Math.cos(a) * err; m.go = { ax: cx - Math.cos(a) * (o.r + .7), ay: cy - Math.sin(a) * (o.r + .7), bx: cx + Math.cos(a) * L, by: cy + Math.sin(a) * L, wind: .1, t: 0 }; }
    }
    const k = Math.min(1, dt * 2); m.x += (0 - m.x) * k * .3; m.y += (0 - m.y) * k * .3; sim.blade(i, m.x, m.y, dt, false); return;
  }
  const g = m.go; if (g.wind > 0) { g.wind -= dt; const k = Math.min(1, dt / Math.max(dt, g.wind + dt)); m.x += (g.ax - m.x) * k; m.y += (g.ay - m.y) * k; sim.blade(i, m.x, m.y, dt, false); return; }
  const dx = g.bx - m.x, dy = g.by - m.y, d = Math.hypot(dx, dy), s = Math.min(d, C.v * dt); m.x += dx / (d || 1) * s; m.y += dy / (d || 1) * s; sim.blade(i, m.x, m.y, dt, true); if (d - s < .02 || b.out > 0) { m.go = null; m.rest = C.rest * (.6 + r() * .8); }
}
