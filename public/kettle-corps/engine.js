/* Kettle Corps: the arena's rules and physics. No page code, so it also runs in Node. The page reads `events`. */
(function (root) {
  const T = 16, W = 88, H = 44;
  const AIR = 0, BRICK = 1, PLATE = 2, CRATE = 3, GLASS = 4, CRACK = 5, GRATE = 6;
  const TILE_HP = [0, 0, 0, 45, 10, 90, 0];
  const TAU = Math.PI * 2;

  // dmg per hit · cd seconds between shots · speed px/s · look: how far the camera leans towards the aim
  const WEAPONS = {
    popper: { name: 'Popper', kind: 'Pistol', cls: 'light', type: 'bullet', dmg: 17, cd: .17, mag: 12, reload: .9, spread: .02, speed: 620, life: .8, recoil: 14, shake: 1.2, look: 60, blurb: 'Quick, honest, never runs dry.' },
    stitcher: { name: 'Stitcher', kind: 'SMG', cls: 'light', type: 'bullet', dmg: 9, cd: .065, mag: 34, reload: 1.2, spread: .085, speed: 600, life: .6, recoil: 9, shake: 1, look: 55, blurb: 'A sewing machine with a temper.' },
    ticker: { name: 'Ticker', kind: 'Rifle', cls: 'light', type: 'bullet', dmg: 15, cd: .105, mag: 28, reload: 1.5, spread: .035, speed: 720, life: .9, recoil: 16, shake: 1.5, look: 80, blurb: 'Steady at any range.' },
    pepper: { name: 'Pepper Mill', kind: 'Shotgun', cls: 'light', type: 'bullet', dmg: 10, cd: .72, mag: 6, reload: 1.7, spread: .16, pellets: 8, speed: 580, life: .34, recoil: 130, shake: 5, look: 45, knock: 2.2, blurb: 'One grind clears the room.' },
    needle: { name: 'Long Needle', kind: 'Sniper', cls: 'light', type: 'bullet', dmg: 78, cd: 1.1, mag: 4, reload: 2, spread: 0, speed: 1500, life: 1, recoil: 110, shake: 5, look: 170, knock: 3, trail: 1, blurb: 'See further. Wait. Breathe out.' },
    cutter: { name: 'Pizza Cutter', kind: 'Ricochet', cls: 'light', type: 'disc', dmg: 34, cd: .42, mag: 8, reload: 1.6, spread: .01, speed: 430, life: 2.4, bounce: 4, recoil: 40, shake: 2, look: 65, blurb: 'Blades that bounce four times.' },
    beater: { name: 'Egg Beater', kind: 'Minigun', cls: 'heavy', type: 'bullet', dmg: 10, cd: .046, mag: 100, reload: 2.8, spread: .075, speed: 680, life: .8, recoil: 13, shake: 1.6, look: 70, spin: .55, heavy: 1, blurb: 'Needs a moment to get going.' },
    torch: { name: 'Crème Torch', kind: 'Flamer', cls: 'heavy', type: 'flame', dmg: 5, cd: .042, mag: 90, reload: 1.9, spread: .14, speed: 250, life: .46, recoil: 4, shake: .6, look: 40, blurb: 'Sets things, and people, alight.' },
    cooker: { name: 'Pressure Cooker', kind: 'Rocket', cls: 'heavy', type: 'rocket', dmg: 92, cd: .9, mag: 3, reload: 2.3, spread: .01, speed: 240, life: 3, blast: 64, recoil: 150, shake: 5, look: 90, blurb: 'Do not open while hot.' },
    lobber: { name: 'Dumpling Lobber', kind: 'Grenades', cls: 'heavy', type: 'lob', dmg: 62, cd: .48, mag: 5, reload: 2, spread: .03, speed: 360, life: 1.5, blast: 52, recoil: 60, shake: 3, look: 70, blurb: 'Bounces round corners, then bursts.' },
    arc: { name: 'Arc Whisk', kind: 'Lightning', cls: 'heavy', type: 'arc', dmg: 6, cd: .055, mag: 70, reload: 1.8, spread: 0, range: 165, recoil: 3, shake: .7, look: 40, blurb: 'Finds them for you, then their friend.' },
    whistler: { name: 'Whistler', kind: 'Charge beam', cls: 'heavy', type: 'beam', dmg: 72, cd: .35, mag: 5, reload: 2.2, spread: 0, range: 900, charge: .55, recoil: 160, shake: 7, look: 120, blurb: 'Hold to build pressure. Pierces all.' },
  };
  const ORDER = Object.keys(WEAPONS);
  const THROWS = {
    timer: { name: 'Egg Timer', kind: 'Bomb', dmg: 100, blast: 66, fuse: 1.7, n: 2 },
    jam: { name: 'Jam Jar', kind: 'Sticky trap', n: 1 },
    tea: { name: 'Tea Bomb', kind: 'Scalding cloud', n: 1 },
  };
  const THROW_ORDER = Object.keys(THROWS);
  const LEVELS = ['easy', 'medium', 'hard', 'elite', 'adaptive'];
  const LEVEL_KIND = { easy: 'mug', medium: 'pot', hard: 'moka', elite: 'samovar', adaptive: 'teapot' };
  const NAMES = {
    easy: ['Dunk', 'Sippy', 'Crumb', 'Dribble', 'Saucer', 'Drip', 'Biscuit', 'Chip'], medium: ['Simmer', 'Potluck', 'Stew', 'Broth', 'Ladle', 'Noodle', 'Lidless', 'Bubble'],
    hard: ['Crema', 'Grinder', 'Scald', 'Roast', 'Robusta', 'Filter', 'Doppio', 'Grounds'], elite: ['Tsarina', 'Furnace', 'Cinder', 'Old Brass', 'Flashover', 'Boiler', 'Ember', 'Redline'],
    adaptive: ['Echo', 'Steep', 'Infuser', 'Second Cup', 'Leaf', 'Oolong', 'Refill', 'Tannin'],
  };
  // What a level is. react: seconds before it may fire · err: aim error once settled (radians) · shaky, settle: extra error at
  // first sight and how fast it fades · turn: radians a second · on, off: burst and pause · nade: how readily it throws ·
  // dodge: chance to react to danger · lead: aims ahead of a moving target · sense: judgement (range, weapon, health) ·
  // hear, sight: pixels · move: share of full speed · tick: seconds between decisions. Adaptive slides along the same scale.
  const SKILL = [
    { react: .65, err: .105, shaky: .24, settle: 1.5, turn: 4.2, on: .34, off: .8, nade: .05, dodge: 0, lead: .05, sense: .05, hear: 150, sight: 300, move: .7, tick: .34 },
    { react: .42, err: .066, shaky: .15, settle: 1, turn: 7, on: .6, off: .45, nade: .13, dodge: .2, lead: .45, sense: .42, hear: 260, sight: 370, move: .88, tick: .25 },
    { react: .31, err: .046, shaky: .1, settle: .75, turn: 10, on: 1.1, off: .24, nade: .24, dodge: .55, lead: .8, sense: .8, hear: 360, sight: 430, move: 1, tick: .18 },
    { react: .13, err: .013, shaky: .03, settle: .4, turn: 17, on: 2.2, off: .1, nade: .24, dodge: .88, lead: 1, sense: 1, hear: 480, sight: 480, move: 1, tick: .13 },
  ];
  // The distance each weapon likes to fight at.
  const IDEAL = { popper: 140, stitcher: 110, ticker: 190, pepper: 60, needle: 290, cutter: 140, beater: 150, torch: 55, cooker: 170, lobber: 150, arc: 95, whistler: 230 };

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), sign = (v) => (v > 0 ? 1 : v < 0 ? -1 : 0);
  const toward = (v, to, d) => (v < to ? Math.min(to, v + d) : Math.max(to, v - d));
  const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

  // ---------- the arena: the Old Teaworks ----------
  function buildMap() {
    const t = new Uint8Array(W * H), back = new Uint8Array(W * H);
    const put = (a, x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) a[j * W + i] = v; };
    const R = (x, y, w, h, v) => { put(t, x, y, w, h, v); put(t, W - x - w, y, w, h, v); };
    const B = (x, y, w, h, v) => { put(back, x, y, w, h, v); put(back, W - x - w, y, w, h, v); };
    const one = (x, y, w, h, v) => put(t, x, y, w, h, v);
    R(0, 0, 2, H, BRICK);
    R(2, 38, 42, 6, BRICK);
    // cellar with three ways down
    R(10, 40, 34, 3, AIR); B(10, 38, 34, 5, 1);
    R(14, 38, 3, 2, AIR); R(14, 38, 3, 1, GRATE); R(30, 38, 3, 2, AIR); R(30, 38, 3, 1, GRATE); R(42, 38, 2, 2, AIR);
    R(22, 40, 1, 3, CRACK); R(26, 42, 2, 1, CRATE);
    // yard
    R(2, 36, 4, 2, BRICK); R(36, 36, 3, 2, BRICK); R(38, 35, 1, 1, CRATE);
    // the drying house
    B(5, 18, 16, 20, 1); for (const y of [20, 26, 33]) { B(7, y, 2, 3, 2); B(11, y, 2, 3, 2); B(17, y, 2, 3, 2); }
    R(6, 31, 15, 1, PLATE); R(10, 31, 3, 1, GRATE); R(8, 24, 15, 1, PLATE); R(15, 24, 3, 1, GRATE); R(5, 17, 15, 1, PLATE); R(9, 17, 3, 1, GRATE);
    R(20, 25, 1, 6, AIR); R(20, 27, 1, 4, CRACK); R(5, 18, 1, 3, PLATE); R(19, 18, 1, 3, GLASS);
    R(17, 30, 1, 1, CRATE); R(18, 30, 1, 1, CRATE); R(18, 29, 1, 1, CRATE); R(9, 23, 1, 1, CRATE);
    // stepping stones
    R(2, 28, 3, 1, GRATE); R(2, 21, 2, 1, BRICK); R(25, 33, 7, 1, GRATE); R(27, 27, 7, 2, BRICK); R(25, 20, 6, 1, GRATE); R(22, 12, 8, 1, PLATE); R(22, 11, 1, 1, CRATE); R(29, 27, 1, 1, BRICK);
    R(28, 26, 1, 1, CRATE); R(33, 26, 1, 1, CRATE);
    // the middle tower
    B(38, 12, 6, 17, 1); B(40, 14, 2, 4, 2); B(40, 23, 2, 4, 2);
    R(39, 29, 5, 1, GRATE); R(37, 20, 7, 1, PLATE); R(41, 20, 3, 1, GRATE); R(37, 10, 7, 2, BRICK); R(42, 10, 2, 2, AIR); R(42, 10, 2, 1, GRATE); R(37, 17, 1, 3, GLASS); R(40, 28, 1, 1, CRATE);
    R(23, 37, 2, 1, CRATE); R(23, 36, 1, 1, CRATE); R(33, 37, 1, 1, CRATE);
    // the right-hand side is not a perfect twin
    one(67, 27, 1, 4, GLASS); one(58, 37, 1, 1, CRATE); one(59, 36, 1, 2, CRATE); one(72, 23, 2, 1, CRATE); one(44, 28, 2, 1, AIR); one(58, 11, 1, 1, CRATE); one(81, 37, 1, 1, CRATE);
    const at = (x, y) => [x * T + T / 2, y * T + T / 2];
    const twin = (list) => list.flatMap(([x, y, ...r]) => [[x, y, ...r], [W - 1 - x, y, ...r]]);
    return {
      t, back,
      spawns: twin([[3, 35], [8, 30], [12, 23], [14, 16], [26, 32], [30, 26], [27, 11], [40, 9], [39, 19], [42, 28], [18, 37], [12, 42], [35, 42], [3, 20]]).map(([x, y]) => at(x, y)),
      urns: twin([[21, 37], [31, 26], [13, 30], [25, 42], [24, 11], [38, 19]]).concat([[43, 9], [70, 16]]).map(([x, y]) => at(x, y)),
      pads: [...twin([[12, 23, 'gun'], [28, 19, 'gun'], [19, 42, 'gun'], [7, 37, 'health'], [26, 11, 'pack'], [35, 42, 'health']]), [43, 19, 'gun'], [44, 9, 'health'], [40, 42, 'gun']].map(([x, y, kind]) => ({ x: x * T + 8, y: y * T + 8, kind, t: 0, live: true, home: true })),
      vents: [[43.5, 42, 190], [24.5, 37, 260], [62.5, 37, 260], [3.5, 35, 170], [83.5, 34, 170]].map(([x, y, h]) => ({ x: x * T + 8, y: (y + 1) * T, h })),
      dummies: [[33.5, 37], [53, 37], [42, 28], [30, 26], [57, 26], [26, 11], [40, 9], [12, 23]].map(([x, y]) => at(x, y)),
    };
  }

  class World {
    /** o: { mode: 'match' | 'practice' | 'demo', player: {name, coat, guns}, bots: [{level, name}], target, time, seed } */
    constructor(o) {
      let s = (o.seed ?? (Math.random() * 2 ** 31)) | 0; this.rnd = () => { s = (s + 0x6d2b79f5) | 0; let q = Math.imul(s ^ (s >>> 15), 1 | s); q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q; return ((q ^ (q >>> 14)) >>> 0) / 4294967296; };
      const m = buildMap(); Object.assign(this, { o, mode: o.mode, map: m, tiles: m.t, back: m.back, hp: new Float32Array(W * H), regrow: [], units: [], shots: [], bombs: [], zones: [], drops: [], events: [], time: 0, left: o.time || 0, over: false });
      for (let i = 0; i < W * H; i++) this.hp[i] = TILE_HP[m.t[i]];
      this.pads = m.pads; this.pads.forEach((p) => this.stock(p));
      this.urns = m.urns.map(([x, y]) => ({ x, y, hx: x, hy: y, vy: 0, hp: 30, dead: 0, flash: 0 }));
      this.flows = new Map(); this.form = o.form ?? 1.2; this.style = { range: 150, n: 0 }; // what adaptive bots know about the player
      this.lift = new Uint8Array(W * H); for (const v of m.vents) for (let y = Math.floor((v.y - v.h) / T); y < v.y / T; y++) this.lift[y * W + Math.floor(v.x / T)] = 1;
      if (o.player) { this.me = this.addUnit({ name: o.player.name || 'You', kind: 'kettle', coat: o.player.coat, guns: o.player.guns }); }
      (o.bots || []).forEach((b) => this.addUnit({ name: b.name, kind: LEVEL_KIND[b.level], coat: LEVEL_KIND[b.level], bot: b.level, guns: this.botGuns(b.level) }));
      if (o.mode === 'practice') m.dummies.forEach(([x, y]) => { const u = this.addUnit({ name: 'Sack', kind: 'sack', coat: 'sack', dummy: true, guns: ['popper'] }); u.home = [x, y]; this.place(u, x, y); });
    }
    botGuns(level) { const l = ['popper', 'stitcher', 'ticker', 'pepper', 'cutter', 'needle'], n = level === 'easy' ? 3 : level === 'medium' ? 5 : 6; return [l[1 + (this.rnd() * (n - 1) | 0)], 'popper']; }
    addUnit(d) {
      const u = { id: this.units.length, w: 12, h: 20, vx: 0, vy: 0, kills: 0, deaths: 0, streak: 0, best: 0, multi: 0, multiT: 0, shotsN: 0, hitsN: 0, dealt: 0, in: { mx: 0, jet: false, down: false, aim: 0, fire: false }, ...d };
      if (u.bot) u.ai = { skill: u.bot === 'adaptive' ? this.form : LEVELS.indexOf(u.bot) };
      this.units.push(u); this.spawn(u); return u;
    }
    place(u, x, y) { u.x = x; u.y = y - 2; u.vx = u.vy = 0; }
    spawn(u) {
      const foes = this.units.filter((q) => q !== u && !q.dead && q.x !== undefined); let best = null, bs = -1;
      for (const p of this.map.spawns) { let d = 600; for (const f of foes) d = Math.min(d, Math.hypot(f.x - p[0], f.y - p[1])); d += this.rnd() * 160; if (d > bs) { bs = d; best = p; } }
      if (u.home) best = u.home;
      this.place(u, best[0], best[1]);
      Object.assign(u, { hp: 100, steam: 100, dead: 0, slot: 0, cd: 0, reload: 0, bloom: 0, spin: 0, charge: 0, melee: 0, meleeCd: 0, dashCd: 0, dashT: 0, aim: 0, face: 1, ground: false, coyote: 0, jetHeld: false, jetWait: 0, jetting: false, choked: false, idle: 0, calm: 9, burn: 0, burnBy: null, slow: 0, shield: u.dummy ? 0 : 1.6, flash: 0, throws: { timer: 2, jam: 1, tea: 1 }, throwSel: 'timer', throwCd: 0, drop: 0 });
      u.guns = (this.mode === 'practice' && !u.dummy ? ORDER : u.loadout || (u.loadout = u.guns)).map((id) => ({ id: id.id || id, ammo: WEAPONS[id.id || id].mag, spare: (id.id || id) === 'popper' ? Infinity : WEAPONS[id.id || id].mag * 3 }));
      if (this.mode === 'practice' && !u.dummy && this.keepSlot) u.slot = this.keepSlot;
      if (u.bot) Object.assign(u.ai, { t: this.rnd() * .3, s: null, mem: new Map(), target: null, vis: false, goal: null, want: '', roam: null, see: 0, track: 0, j: 0, j1: 0, jt: 0, burst: 0, strafe: 1, strafeT: 0, swapT: 0, fleeT: 0, smashT: 0, stuck: 0, lx: 0, ly: 0, range: 140, wait: false, smash: null, toss: null, urn: null });
      this.emit('spawn', { u });
    }
    emit(t, d) { if (this.events.length < 600) this.events.push({ t, ...d }); }

    // ---------- tiles ----------
    at(x, y) { return x < 0 || x >= W || y >= H ? BRICK : y < 0 ? AIR : this.tiles[y * W + x]; }
    solid(x, y) { const v = this.at(x, y); return v > 0 && v < 6; }
    solidPx(x, y) { return this.solid(Math.floor(x / T), Math.floor(y / T)); }
    harm(x, y, d) {
      if (x < 0 || y < 0 || x >= W || y >= H) return false;
      const i = y * W + x, v = this.tiles[i]; if (!TILE_HP[v]) return false;
      this.hp[i] -= d; if (this.hp[i] > 0) { this.emit('chip', { x: x * T + 8, y: y * T + 8, v }); return false; }
      this.tiles[i] = AIR; this.regrow.push({ i, v, t: 24 + this.rnd() * 10 }); this.flows.clear(); this.emit('break', { x, y, v }); return true;
    }
    /** True when a straight line between two points meets no solid tile. */
    clear(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / 7); for (let i = 1; i < n; i++) if (this.solidPx(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; }

    // ---------- one step ----------
    step(dt) {
      this.time += dt;
      if (this.mode === 'match' && !this.over) { this.left -= dt; if (this.left <= 0) { this.left = 0; this.finish(); } }
      this.flowT = (this.flowT || 0) + dt; if (this.flowT > .4) { this.flowT = 0; this.flows.clear(); }
      for (const u of this.units) {
        if (u.dead) { u.dead -= dt; if (u.dead <= 0 && !this.over) this.spawn(u); else if (u.dead <= 0) u.dead = .01; continue; }
        if (u.bot) this.think(u, dt);
        if (this.over) Object.assign(u.in, { mx: 0, jet: false, fire: false, down: false, toss: false, melee: false, dash: false });
        this.body(u, dt); if (!u.dummy) this.hands(u, dt); this.health(u, dt);
      }
      this.fly(dt); this.things(dt);
    }
    finish() { if (!this.over) { this.over = true; this.emit('over', {}); } }

    body(u, dt) {
      const i = u.in, gun = WEAPONS[u.guns[u.slot].id];
      const max = (u.ground ? 110 : 126) * (u.slow > 0 ? .5 : 1) * (gun.heavy ? (i.fire ? .6 : .85) : 1);
      const want = clamp(i.mx, -1, 1) * max, acc = u.dashT > 0 ? 120 : u.ground ? (want ? 950 : 1200) : (want ? 640 : 240);
      u.vx = toward(u.vx, want, acc * dt); u.dashT -= dt; u.dashCd -= dt; u.slow -= dt;
      if (i.dash && u.dashCd <= 0 && u.steam >= 22) { const d = sign(i.mx) || u.face; u.vx = d * 350; u.vy = Math.min(u.vy * .2, 0) - 30; u.dashT = .13; u.dashCd = .5; u.steam -= 22; u.idle = 0; this.emit('dash', { u, d }); }
      i.dash = false;
      // steam jet: a tap hops, a hold flies
      u.jetting = false; u.coyote -= dt; u.jetWait -= dt; u.idle += dt;
      if (i.jet) {
        if (!u.jetHeld && u.coyote > 0) { u.vy = -195 * (u.slow > 0 ? .7 : 1); u.coyote = 0; u.jetWait = .13; u.ground = false; this.emit('jump', { u }); }
        else if (u.jetWait <= 0 && !u.choked) {
          if (u.steam > 0) { u.vy = Math.max(u.vy - 1290 * dt, Math.min(u.vy, -178)); u.steam = Math.max(0, u.steam - 33 * dt); u.jetting = true; u.idle = 0; if (u.steam === 0) { u.choked = true; this.emit('sputter', { u }); } }
        }
      } else u.choked = u.choked && u.steam < 12;
      if (u.choked && u.steam > 25) u.choked = false;
      u.jetHeld = i.jet;
      if (u.idle > .3) u.steam = Math.min(100, u.steam + (u.ground ? 58 : 13) * dt);
      for (const v of this.map.vents) if (Math.abs(u.x - v.x) < 15 && u.y < v.y && u.y > v.y - v.h && !this.blocked(v, u.y)) { u.vy = Math.max(u.vy - 1150 * dt, Math.min(u.vy, -190)); u.steam = Math.min(100, u.steam + 70 * dt); u.choked = false; }
      u.vy = Math.min(u.vy + 640 * dt, i.down ? 400 : 320);
      const was = u.ground, fall = u.vy;
      this.slide(u, u.vx * dt, u.vy * dt, i.down);
      if (u.ground) { u.coyote = .09; if (!was && fall > 150) this.emit('land', { u, v: fall }); }
      if (u.y < -40) { u.y = -40; u.vy = Math.max(0, u.vy); }
    }
    blocked(v, y) { const x = Math.floor(v.x / T); for (let j = Math.floor((v.y - 4) / T); j > Math.floor(y / T); j--) if (this.solid(x, j)) return true; return false; }
    slide(u, dx, dy, drop) {
      const hw = u.w / 2, hh = u.h / 2;
      let nx = u.x + dx; const y0 = Math.floor((u.y - hh + 1) / T), y1 = Math.floor((u.y + hh - 1) / T);
      if (dx) { const ex = Math.floor((nx + sign(dx) * hw) / T); for (let j = y0; j <= y1; j++) if (this.solid(ex, j)) { nx = dx > 0 ? ex * T - hw - .01 : (ex + 1) * T + hw + .01; u.vx = 0; u.bump = sign(dx); break; } }
      u.x = nx;
      let ny = u.y + dy; const x0 = Math.floor((u.x - hw + .5) / T), x1 = Math.floor((u.x + hw - .5) / T); u.ground = false; u.grate = false;
      if (dy >= 0) {
        const feet = u.y + hh, ey = Math.floor((ny + hh) / T);
        for (let i = x0; i <= x1; i++) { const v = this.at(i, ey), top = ey * T; if ((v && v < 6) || (v === GRATE && !drop && feet <= top + .6)) { ny = top - hh - .01; u.ground = true; if (v === GRATE) u.grate = true; u.vy = 0; } }
      } else { const ey = Math.floor((ny - hh) / T); for (let i = x0; i <= x1; i++) if (this.solid(i, ey)) { ny = (ey + 1) * T + hh + .01; u.vy = 0; break; } }
      u.y = ny;
    }

    hands(u, dt) {
      const i = u.in, s = u.guns[u.slot], w = WEAPONS[s.id];
      u.aim = i.aim; u.face = Math.cos(u.aim) >= 0 ? 1 : -1;
      u.cd -= dt; u.melee -= dt; u.meleeCd -= dt; u.throwCd -= dt; u.drop -= dt; u.bloom = Math.max(0, u.bloom - dt * 2.6);
      if (i.swap) { const n = u.guns.length; if (n > 1) { u.slot = (u.slot + (i.swap > 0 ? 1 : n - 1)) % n; this.swapped(u); } i.swap = 0; return; }
      if (i.slot !== undefined) { if (u.guns[i.slot] && i.slot !== u.slot) { u.slot = i.slot; this.swapped(u); } i.slot = undefined; return; }
      if (i.cycle) { for (let k = 0; k < 3; k++) { u.throwSel = THROW_ORDER[(THROW_ORDER.indexOf(u.throwSel) + 1) % 3]; if (u.throws[u.throwSel]) break; } i.cycle = false; }
      if (i.melee && u.meleeCd <= 0) this.swing(u); i.melee = false;
      if (i.toss && u.throwCd <= 0) this.toss(u); i.toss = false;
      if (i.reload && u.reload <= 0 && s.ammo < w.mag && s.spare > 0) this.startReload(u); i.reload = false;
      if (u.reload > 0) { u.reload -= dt; u.charge = 0; if (u.reload <= 0) { const n = Math.min(w.mag - s.ammo, s.spare); s.ammo += n; if (this.mode !== 'practice') s.spare -= n; this.emit('reloaded', { u }); } }
      const want = i.fire && u.reload <= 0 && u.melee <= 0;
      if (w.spin) u.spin = toward(u.spin, want ? 1 : 0, dt / w.spin);
      if (want && s.ammo <= 0) { if (s.spare > 0) this.startReload(u); else if (u.cd <= 0) { this.emit('empty', { u }); u.cd = .25; const k = u.guns.findIndex((g) => g.ammo + g.spare > 0); if (k >= 0) { u.slot = k; this.swapped(u); } } return; }
      if (w.charge) { if (!want) { u.charge = 0; return; } if (u.cd > 0) return; if (u.charge === 0) this.emit('charge', { u }); u.charge += dt; if (u.charge < w.charge) return; u.charge = 0; }
      if (want && u.cd <= 0 && (!w.spin || u.spin > .85)) this.shoot(u, s, w);
    }
    swapped(u) { u.reload = 0; u.charge = 0; u.spin = 0; u.cd = .18; if (u === this.me && this.mode === 'practice') this.keepSlot = u.slot; this.emit('swap', { u }); }
    startReload(u) { u.reload = WEAPONS[u.guns[u.slot].id].reload; this.emit('reload', { u }); }
    muzzle(u, len = 17) { const px = u.x, py = u.y + 1, x = px + Math.cos(u.aim) * len, y = py + Math.sin(u.aim) * len; return this.clear(px, py, x, y) && !this.solidPx(x, y) ? [x, y] : [px, py]; }
    shoot(u, s, w) {
      s.ammo--; u.cd = w.cd; u.shield = 0; u.shotsN++;
      const [x, y] = this.muzzle(u), n = w.pellets || 1;
      this.emit('shot', { u, w: s.id, x, y, a: u.aim });
      if (w.type === 'arc') this.arc(u, w, x, y); else if (w.type === 'beam') this.beam(u, w, x, y);
      else for (let k = 0; k < n; k++) {
        const a = u.aim + (this.rnd() + this.rnd() - 1) * w.spread * (1 + u.bloom), v = w.speed * (n > 1 ? .85 + this.rnd() * .3 : 1);
        const b = { x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: w.life * (w.type === 'flame' || n > 1 ? .8 + this.rnd() * .4 : 1), age: 0, dmg: w.dmg, by: u, w: s.id, type: w.type, bounce: w.bounce || 0, hit: null, r: w.type === 'flame' ? 5 : w.type === 'bullet' ? 1 : 3 };
        if (w.type === 'lob') { b.vx += u.vx * .3; b.vy -= 50; } if (w.type === 'flame') { b.vx += u.vx * .6; b.vy += u.vy * .4; }
        this.shots.push(b);
      }
      u.bloom = Math.min(2, u.bloom + (w.cd < .2 ? .16 : .5));
      u.vx -= Math.cos(u.aim) * w.recoil; u.vy -= Math.sin(u.aim) * w.recoil * .7;
    }
    arc(u, w, x, y) {
      const pts = [[x, y]]; let cx = x, cy = y, last = u, done = new Set([u]);
      for (let k = 0; k < 3; k++) {
        let best = null, bd = k ? 80 : w.range;
        for (const q of this.units) { if (q.dead || done.has(q)) continue; const d = Math.hypot(q.x - cx, q.y - cy); if (d < bd && (k || Math.abs(angDiff(u.aim, Math.atan2(q.y - cy, q.x - cx))) < .42) && this.clear(cx, cy, q.x, q.y)) { best = q; bd = d; } }
        if (!best) break; done.add(best); cx = best.x; cy = best.y; pts.push([cx, cy]); this.hurt(best, w.dmg * (k ? .6 : 1), u, 'arc', Math.cos(u.aim) * 12, -4); last = best;
      }
      if (last === u) { const r = this.ray(x, y, u.aim + (this.rnd() - .5) * .3, w.range * .75); pts.push([r.x, r.y]); if (r.tile) this.harm(r.tx, r.ty, 5); for (const q of this.urns) if (!q.dead && Math.hypot(q.x - r.x, q.y - r.y) < 22) this.hitUrn(q, 6, u); }
      this.emit('arc', { pts, u });
    }
    ray(x, y, a, max, pierce) { const c = Math.cos(a) * 4, s = Math.sin(a) * 4; for (let d = 0; d < max; d += 4) { x += c; y += s; const tx = Math.floor(x / T), ty = Math.floor(y / T); if (this.solid(tx, ty)) { if (pierce && this.harm(tx, ty, 200)) continue; return { x, y, tx, ty, tile: true }; } } return { x, y }; }
    beam(u, w, x, y) {
      const r = this.ray(x, y, u.aim, w.range, true), L = Math.hypot(r.x - x, r.y - y), c = Math.cos(u.aim), s = Math.sin(u.aim);
      const near = (q, pad) => { const t = (q.x - x) * c + (q.y - y) * s; return t > -6 && t < L + 6 && Math.abs((q.x - x) * s - (q.y - y) * c) < pad; };
      for (const q of this.units) if (q !== u && !q.dead && near(q, 12)) this.hurt(q, w.dmg, u, 'whistler', c * 160, s * 120 - 40);
      for (const q of this.urns) if (!q.dead && near(q, 10)) this.hitUrn(q, 60, u);
      this.emit('beam', { x, y, x1: r.x, y1: r.y, u });
    }
    swing(u) {
      u.melee = .26; u.meleeCd = .48; u.shield = 0; u.charge = 0; this.emit('swing', { u }); let hit = false;
      const inArc = (x, y, r) => Math.hypot(x - u.x, y - u.y) < r && Math.abs(angDiff(u.aim, Math.atan2(y - u.y, x - u.x))) < 1.15;
      for (const q of this.units) if (q !== u && !q.dead && (inArc(q.x, q.y, 34) || Math.hypot(q.x - u.x, q.y - u.y) < 14)) { this.hurt(q, 48, u, 'skillet', Math.cos(u.aim) * 260, Math.sin(u.aim) * 160 - 90); hit = true; }
      for (const q of this.urns) if (!q.dead && inArc(q.x, q.y, 32)) { this.hitUrn(q, 15, u); hit = true; }
      const seen = new Set(); for (const d of [12, 20, 28]) for (const a of [-.5, 0, .5]) { const tx = Math.floor((u.x + Math.cos(u.aim + a) * d) / T), ty = Math.floor((u.y + Math.sin(u.aim + a) * d) / T), k = tx + ty * W; if (!seen.has(k)) { seen.add(k); if (TILE_HP[this.at(tx, ty)]) { this.harm(tx, ty, 46); hit = true; } } }
      if (hit) this.emit('clang', { x: u.x + Math.cos(u.aim) * 18, y: u.y + Math.sin(u.aim) * 18 });
    }
    toss(u) {
      let k = u.throwSel; if (!u.throws[k]) { k = THROW_ORDER.find((q) => u.throws[q]); if (!k) { this.emit('empty', { u }); return; } u.throwSel = k; }
      if (this.mode !== 'practice') u.throws[k]--; u.throwCd = .45; u.shield = 0;
      const [x, y] = this.muzzle(u, 10), v = 330; this.bombs.push({ k, x, y, vx: Math.cos(u.aim) * v + u.vx * .4, vy: Math.sin(u.aim) * v - 50, by: u, t: THROWS[k].fuse || 4, beep: 0, spin: 0 }); this.emit('throw', { u });
    }

    health(u, dt) {
      u.shield -= dt; u.flash -= dt; u.calm += dt; u.multiT -= dt; if (u.multiT <= 0) u.multi = 0;
      if (u.burn > 0) { u.burn -= dt; u.burnTick = (u.burnTick || 0) + dt; if (u.burnTick > .25) { u.burnTick = 0; this.hurt(u, 2.5, u.burnBy, 'torch', 0, 0, true); if (u.dead) return; } }
      if (u.calm > 5 && u.hp < 100) u.hp = Math.min(100, u.hp + 9 * dt);
      if (u.bot || u === this.me) for (const p of this.pads) {
        if (!p.live || Math.abs(p.x - u.x) > 16 || Math.abs(p.y - u.y) > 20) continue;
        if (p.kind === 'health') { if (u.hp < 99) { u.hp = Math.min(100, u.hp + 50); this.taken(u, p); } }
        else if (p.kind === 'pack') { let any = false; for (const k of THROW_ORDER) if (u.throws[k] < THROWS[k].n) { u.throws[k] = THROWS[k].n; any = true; } for (const g of u.guns) { const m = WEAPONS[g.id].mag * 3; if (g.spare < m) { g.spare = m; any = true; } } if (any) this.taken(u, p); }
        else if (u.drop <= 0 && this.mode !== 'practice') {
          const own = u.guns.find((g) => g.id === p.gun); if (own) { if (own.spare < WEAPONS[p.gun].mag * 3) { own.spare = WEAPONS[p.gun].mag * 3; this.taken(u, p); } continue; }
          const better = u.bot && u.ai.s && u.ai.s.sense > .25 && WEAPONS[p.gun].cls === 'heavy' && WEAPONS[u.guns[u.slot].id].cls !== 'heavy';
          if (u.guns.length < 2 || u.in.pick || better) {
            const g = { id: p.gun, ammo: p.ammo ?? WEAPONS[p.gun].mag, spare: p.spare ?? WEAPONS[p.gun].mag * 2 };
            this.taken(u, p); if (u.guns.length < 2) { u.guns.push(g); u.slot = u.guns.length - 1; } else { const old = u.guns[u.slot]; u.guns[u.slot] = g; if (old.id !== 'popper') this.leave(old, u.x, u.y); }
            u.reload = 0; u.charge = 0; u.spin = 0; u.drop = .5;
          }
        }
      }
      u.in.pick = false;
    }
    leave(g, x, y) { this.pads.push({ kind: 'gun', gun: g.id, ammo: g.ammo, spare: g.spare, x, y, vy: -60, live: true, t: 14, home: false }); }
    stock(p) { if (p.kind === 'gun') { const heavy = ORDER.filter((k) => WEAPONS[k].cls === 'heavy'), all = this.rnd() < .7 ? heavy : ORDER.slice(1, 6); p.gun = all[this.rnd() * all.length | 0]; } p.live = true; }
    taken(u, p) { p.live = false; p.t = p.kind === 'gun' ? 12 : 15; this.emit('pick', { u, kind: p.kind, gun: p.gun, x: p.x, y: p.y }); }

    hurt(u, d, by, w, kx = 0, ky = 0, quiet = false) {
      if (u.dead || this.over) return; if (u.shield > 0) { this.emit('shielded', { u }); return; }
      if (by === u) d *= .5;
      u.hp -= d; u.calm = 0; if (!quiet) { u.flash = .09; u.vx = clamp(u.vx + kx, -420, 420); u.vy = clamp(u.vy + ky, -360, 360); }
      if (by && by !== u) { by.hitsN++; by.dealt += d; if (by === this.me && !quiet) { this.style.range += (Math.hypot(u.x - by.x, u.y - by.y) - this.style.range) * .12; this.style.n++; } u.last = by; u.lastT = this.time; }
      this.emit('hurt', { u, d, by, w, quiet, kx, ky });
      if (u.hp <= 0) this.kill(u, by, w);
    }
    kill(u, by, w) {
      if ((!by || by === u) && u.last && this.time - u.lastT < 4) by = u.last;
      u.dead = u.dummy ? 2 : 2.6; u.deaths++; u.burn = 0; const ended = u.streak; u.streak = 0; u.jetting = false;
      let multi = 0;
      if (by && by !== u) { by.kills++; by.streak++; by.best = Math.max(by.best, by.streak); by.multi++; by.multiT = 4; multi = by.multi; } else if (!u.dummy) u.kills = Math.max(0, u.kills - 1);
      const g = u.guns[u.slot]; if (!u.dummy && this.mode !== 'practice' && g.id !== 'popper' && g.ammo + g.spare > 0) this.leave(g, u.x, u.y);
      this.emit('kill', { u, by: by === u ? null : by, w, multi, ended });
      // form: up when the player scores, down when the player falls, slower near the ends of the scale
      if (this.me && by && this.mode === 'match') { if (by === this.me) this.form = clamp(this.form + .2 * (1.25 - this.form / 3), .15, 3); else if (u === this.me) this.form = clamp(this.form - .26 * (.35 + this.form / 3), .15, 3); }
      if (this.mode === 'match' && by && this.o.target && by.kills >= this.o.target) this.finish();
    }
    hitUrn(q, d, by) { q.hp -= d; q.flash = .08; q.by = by; if (q.hp <= 0 && !q.fuse) q.fuse = .07; }
    explode(x, y, r, dmg, by, w) {
      this.emit('boom', { x, y, r });
      for (const u of this.units) { if (u.dead) continue; const d = Math.hypot(u.x - x, u.y - y); if (d > r + 8) continue; const f = clamp(1.15 - d / (r + 8), .2, 1) * (this.clear(x, y - 2, u.x, u.y) ? 1 : .35), a = Math.atan2(u.y - 6 - y, u.x - x); this.hurt(u, dmg * f, by, w, Math.cos(a) * 330 * f, Math.sin(a) * 280 * f - 60); }
      for (const q of this.urns) if (!q.dead && Math.hypot(q.x - x, q.y - y) < r) this.hitUrn(q, 60, by);
      const R = Math.ceil(r / T), cx = Math.floor(x / T), cy = Math.floor(y / T); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const d = Math.hypot((cx + i + .5) * T - x, (cy + j + .5) * T - y); if (d < r) this.harm(cx + i, cy + j, dmg * (1.3 - d / r)); }
    }

    fly(dt) {
      const keep = [];
      for (const b of this.shots) {
        b.life -= dt; b.age += dt; b.px = b.x; b.py = b.y; let dead = false;
        if (b.type === 'rocket') { const v = Math.hypot(b.vx, b.vy), k = Math.min(560, v + 620 * dt) / v; b.vx *= k; b.vy *= k; } else if (b.type === 'lob') b.vy += 560 * dt; else if (b.type === 'flame') { b.vx *= 1 - 1.6 * dt; b.vy = b.vy * (1 - 1.6 * dt) - 40 * dt; b.r = 4 + b.age * 18; }
        const n = Math.max(1, Math.ceil(Math.hypot(b.vx, b.vy) * dt / 5));
        for (let k = 0; k < n && !dead; k++) {
          const ox = b.x, oy = b.y; b.x += b.vx * dt / n; b.y += b.vy * dt / n;
          if (b.type !== 'flame') for (const u of this.units) { // a swinging skillet sends shots back
            if (u.dead || u === b.by || u.melee < .08) continue;
            if (Math.hypot(b.x - u.x, b.y - u.y) < 26 && Math.abs(angDiff(u.aim, Math.atan2(b.y - u.y, b.x - u.x))) < 1.3) { const v = Math.hypot(b.vx, b.vy) * 1.1; b.vx = Math.cos(u.aim) * v; b.vy = Math.sin(u.aim) * v; b.by = u; b.life = Math.max(b.life, .6); b.back = true; b.hit = null; this.emit('deflect', { x: b.x, y: b.y, u }); }
          }
          const tx = Math.floor(b.x / T), ty = Math.floor(b.y / T);
          if (this.solid(tx, ty)) {
            const broke = this.harm(tx, ty, b.type === 'flame' ? 2 : b.dmg);
            if (b.type === 'rocket' || b.type === 'flame') { dead = true; b.x = ox; b.y = oy; if (b.type === 'flame') break; }
            else if (b.type === 'disc' || b.type === 'lob') {
              if (!broke) { const hx = this.solidPx(b.x, oy), hy = this.solidPx(ox, b.y), f = b.type === 'lob' ? .55 : 1; b.x = ox; b.y = oy; if (hx || !hy) b.vx *= -f; if (hy || !hx) b.vy *= -f; if (b.type === 'lob') b.vx *= .85; else if (--b.bounce < 0) dead = true; b.hit = null; this.emit('bounce', { x: b.x, y: b.y, disc: b.type === 'disc' }); }
            } else if (!(broke && b.w === 'needle')) { dead = true; this.emit('spark', { x: ox, y: oy, a: Math.atan2(b.vy, b.vx) }); }
            if (dead) break;
          }
          if (b.y < -200) dead = true;
          for (const u of this.units) {
            if (u.dead || (u === b.by && (b.type !== 'disc' || b.age < .25 || !b.back))) continue; if (b.hit === u) continue;
            if (Math.abs(b.x - u.x) < u.w / 2 + b.r + 1 && Math.abs(b.y - u.y) < u.h / 2 + b.r) {
              const a = Math.atan2(b.vy, b.vx), head = b.type === 'bullet' && b.y < u.y - 6, kn = 22 * (WEAPONS[b.w].knock || 1);
              if (b.type === 'flame') { u.burn = 2.2; u.burnBy = b.by; this.hurt(u, b.dmg, b.by, b.w, 0, 0, true); dead = true; }
              else if (b.type === 'rocket' || b.type === 'lob') dead = true;
              else { this.hurt(u, b.dmg * (head ? 1.25 : 1), b.by, b.back ? 'skillet' : b.w, Math.cos(a) * kn, Math.sin(a) * kn - 4); this.emit('impact', { x: b.x, y: b.y, a, u }); if (b.type === 'disc') b.hit = u; else if (b.w !== 'needle') dead = true; else b.hit = u; }
              if (dead) break;
            }
          }
          if (!dead) for (const q of this.urns) if (!q.dead && Math.abs(b.x - q.x) < 7 + b.r && Math.abs(b.y - q.y) < 8 + b.r) { this.hitUrn(q, b.dmg, b.by); this.emit('spark', { x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx) }); dead = true; break; }
        }
        if (b.life <= 0) dead = true;
        if (dead) { if (b.type === 'rocket' || b.type === 'lob') this.explode(b.x, b.y, WEAPONS[b.w].blast, WEAPONS[b.w].dmg, b.by, b.w); } else keep.push(b);
      }
      this.shots = keep;
    }

    things(dt) {
      this.bombs = this.bombs.filter((b) => {
        b.t -= dt; b.vy += 600 * dt; b.spin += b.vx * dt * .06; let land = false;
        const nx = b.x + b.vx * dt; if (this.solidPx(nx + sign(b.vx) * 3, b.y)) { b.vx *= -.5; land = true; } else b.x = nx;
        const ny = b.y + b.vy * dt, hitG = b.vy > 0 && this.at(Math.floor(b.x / T), Math.floor((ny + 4) / T)) === GRATE && Math.floor((b.y + 4) / T) < Math.floor((ny + 4) / T);
        if (hitG || this.solidPx(b.x, ny + sign(b.vy) * 4)) { if (Math.abs(b.vy) > 60) this.emit('bounce', { x: b.x, y: b.y }); b.vy *= -.42; b.vx *= .72; if (Math.abs(b.vy) < 30) b.vy = 0; land = true; } else b.y = ny;
        if (b.k === 'timer') { b.beep -= dt; if (b.beep <= 0) { b.beep = clamp(b.t * .22, .06, .4); this.emit('beep', { x: b.x, y: b.y }); } if (b.t <= 0) { this.explode(b.x, b.y, THROWS.timer.blast, THROWS.timer.dmg, b.by, 'timer'); return false; } return true; }
        const on = land || b.t <= 0 || this.units.some((u) => !u.dead && u !== b.by && Math.hypot(u.x - b.x, u.y - b.y) < 12);
        if (!on) return true;
        if (b.k === 'jam') { let y = b.y; for (let k = 0; k < 30 && !this.solidPx(b.x, y + 4) && this.at(Math.floor(b.x / T), Math.floor((y + 4) / T)) !== GRATE; k++) y += 4; this.zones.push({ k: 'jam', x: b.x, y: Math.floor((y + 4) / T) * T, r: 30, t: 8, by: b.by, tick: 0 }); this.emit('splat', { x: b.x, y: b.y }); }
        else { this.zones.push({ k: 'tea', x: b.x, y: b.y - 8, r: 46, t: 5, by: b.by, tick: 0 }); this.emit('gas', { x: b.x, y: b.y }); }
        return false;
      });
      this.zones = this.zones.filter((z) => {
        z.t -= dt; z.tick -= dt; const bite = z.tick <= 0; if (bite) z.tick = .3;
        for (const u of this.units) { if (u.dead) continue; if (z.k === 'jam') { if (Math.abs(u.x - z.x) < z.r && u.y + u.h / 2 > z.y - 5 && u.y < z.y) { u.slow = .25; if (bite && u !== z.by) this.hurt(u, 2.5, z.by, 'jam', 0, 0, true); } } else if (bite && Math.hypot(u.x - z.x, u.y - z.y) < z.r) this.hurt(u, 5, z.by, 'tea', 0, 0, true); }
        return z.t > 0;
      });
      for (const q of this.urns) {
        q.flash -= dt;
        if (q.dead) { q.dead -= dt; if (q.dead <= 0) { const free = !this.units.some((u) => !u.dead && Math.hypot(u.x - q.hx, u.y - q.hy) < 24); if (free) Object.assign(q, { dead: 0, x: q.hx, y: q.hy, vy: 0, hp: 30, fuse: 0 }); else q.dead = 1; } continue; }
        q.vy = Math.min(300, q.vy + 600 * dt); const ny = q.y + q.vy * dt, f = this.at(Math.floor(q.x / T), Math.floor((ny + 7) / T)); if (f) { q.y = Math.floor((ny + 7) / T) * T - 7.01; q.vy = 0; } else q.y = ny;
        if (q.fuse) { q.fuse -= dt; if (q.fuse <= 0) { q.dead = 18; q.fuse = 0; this.explode(q.x, q.y, 62, 75, q.by, 'urn'); } }
      }
      this.pads = this.pads.filter((p) => {
        if (p.home) { if (!p.live) { p.t -= dt; if (p.t <= 0) { this.stock(p); this.emit('stock', { x: p.x, y: p.y }); } } return true; }
        p.t -= dt; p.vy = Math.min(260, p.vy + 500 * dt); const ny = p.y + p.vy * dt, f = this.at(Math.floor(p.x / T), Math.floor((ny + 7) / T)); if (p.vy > 0 && f) { p.y = Math.floor((ny + 7) / T) * T - 7.01; p.vy = 0; } else p.y = ny; return p.live && p.t > 0;
      });
      this.regrow = this.regrow.filter((r) => {
        r.t -= dt; if (r.t > 0) return true; const x = r.i % W, y = r.i / W | 0, X = x * T + 8, Y = y * T + 8;
        if (this.units.some((u) => !u.dead && Math.abs(u.x - X) < 18 && Math.abs(u.y - Y) < 22)) { r.t = 1; return true; }
        this.tiles[r.i] = r.v; this.hp[r.i] = TILE_HP[r.v]; this.flows.clear(); this.emit('regrow', { x, y }); return false;
      });
    }

    // ---------- bots ----------
    // Each bot: senses (sight, hearing, memory), decides what it wants a few times a second, then steers, aims and
    // fires every step. Every level runs the same code; only the numbers in SKILL differ, so no level cheats.

    /** Cost to reach the goal from every cell (Dijkstra outward from the goal), shared by bots that want the same place. Breakable tiles can be crossed at a price. */
    flow(gx, gy) {
      const key = gy * W + gx; let f = this.flows.get(key); if (f) return f;
      f = new Int16Array(W * H).fill(-1); const B = Array.from({ length: 64 }, () => []); let left = 1; B[0].push(key); const best = new Int16Array(W * H).fill(32000); best[key] = 0;
      const toll = (x, y) => { const v = this.at(x, y); return v === AIR || v === GRATE ? 0 : v === CRATE || v === GLASS ? 7 : v === CRACK ? 13 : -1; };
      for (let c = 0; left > 0 && c < 9000; c++) {
        const b = B[c & 63];
        while (b.length) {
          const k = b.pop(); left--; if (f[k] >= 0) continue; f[k] = c; const x = k % W, y = k / W | 0;
          for (let d = 0; d < 4; d++) {
            const nx = x + (d === 0 ? 1 : d === 1 ? -1 : 0), ny = y + (d === 2 ? 1 : d === 3 ? -1 : 0); if (nx < 1 || ny < 1 || nx >= W - 1 || ny >= H) continue;
            const n = ny * W + nx; if (f[n] >= 0) continue; const t0 = toll(nx, ny), t1 = toll(nx, ny - 1); if (t0 < 0 || t1 < 0) continue;
            const v = c + (d === 2 && !this.lift[n] ? 2 : 1) + t0 + t1; if (v < best[n]) { best[n] = v; B[v & 63].push(n); left++; }
          }
        }
      }
      this.flows.set(key, f); return f;
    }
    cell(x, y) { let cx = Math.floor(x / T), cy = Math.floor(y / T); if (this.solid(cx, cy - 1) && !this.solid(cx, cy + 1)) cy++; return [clamp(cx, 1, W - 2), clamp(cy, 1, H - 1)]; }

    think(u, dt) {
      const a = u.ai, i = u.in; a.t -= dt; a.strafeT -= dt; a.swapT -= dt; a.fleeT -= dt; a.smashT -= dt;
      if (a.t <= 0 || !a.s) { a.s = this.skillOf(u); a.t = a.s.tick * (.8 + this.rnd() * .4); this.decide(u, a, a.s); }
      const s = a.s, t = a.target; i.fire = false; i.jet = false; i.down = false; i.mx = 0;
      this.steer(u, a, s, t); this.gunplay(u, a, s, t, dt);
    }
    /** The numbers for this bot right now, blended between two levels. Adaptive bots follow the player's form. */
    skillOf(u) {
      const a = u.ai; if (u.bot === 'adaptive' && this.me) a.skill = this.form;
      const v = clamp(a.skill, 0, 3), lo = SKILL[v | 0], hi = SKILL[Math.min(3, (v | 0) + 1)], k = v % 1, s = {}; for (const q in lo) s[q] = lo[q] + (hi[q] - lo[q]) * k; return s;
    }
    reachOf(w) { return w.range || w.speed * w.life * (w.type === 'rocket' ? 1.8 : w.type === 'lob' ? .7 : .95); }
    /** How good a weapon is at a distance, for choosing between the two in hand. */
    fit(g, d) { const w = WEAPONS[g.id]; if (g.ammo + g.spare <= 0 || d > this.reachOf(w) || (w.blast && d < w.blast + 12)) return 0; return (w.cls === 'heavy' ? 1.3 : g.id === 'popper' ? .6 : 1) * (1.1 - Math.min(.9, Math.abs(d - IDEAL[g.id]) / (IDEAL[g.id] + 140))) * (g.ammo ? 1 : .5); }

    decide(u, a, s) {
      const R = this.rnd, now = this.time, dist = (q) => Math.hypot(q.x - u.x, q.y - u.y); let best = null, bs = 1e9;
      // senses
      for (const q of this.units) {
        if (q === u) continue; if (q.dead) { a.mem.delete(q.id); continue; } const d = dist(q), sees = d < s.sight && this.clear(u.x, u.y - 3, q.x, q.y - 2);
        if (sees) a.mem.set(q.id, { x: q.x, y: q.y, t: now, sees: true });
        else { const loud = q.in.fire && q.cd > 0 && d < s.hear, hitMe = u.last === q && now - u.lastT < .6, m = a.mem.get(q.id); if (loud || hitMe) a.mem.set(q.id, { x: q.x + (R() - .5) * d * .25, y: q.y, t: now }); else if (m) m.sees = false; }
        const m = a.mem.get(q.id); if (!m) continue; if (now - m.t > 5) { a.mem.delete(q.id); continue; } if (q.shield > 0) continue;
        let crowd = 0; for (const o of this.units) if (o !== u && o.bot && !o.dead && o.ai.target === q) crowd++; // spread out: no pile-on
        const v = d - (m.sees ? 300 : 0) - (q === a.target ? 70 : 0) - (u.last === q && now - u.lastT < 2 ? 90 : 0) - (100 - q.hp) * s.sense * 1.1 + crowd * 55 + (now - m.t) * 40; if (v < bs) { bs = v; best = q; }
      }
      if (best !== a.target) { a.track = 0; a.see = 0; } a.target = best; const mem = best && a.mem.get(best.id); a.vis = !!(mem && mem.sees); const d = best ? dist(best) : 999;

      // what it wants: health, a better weapon, supplies, its target, or just somewhere to be
      const near = (kind, ok) => { let b = null, v = 1e9; for (const p of this.pads) if (p.live && p.kind === kind && (!ok || ok(p))) { const q = dist(p); if (q < v) { v = q; b = p; } } return b && [b, v]; };
      const hasHeavy = u.guns.some((g) => WEAPONS[g.id].cls === 'heavy' && g.ammo + g.spare > 0), dry = u.guns.every((g) => g.ammo + g.spare < WEAPONS[g.id].mag || g.id === 'popper');
      let goal = null, top = 0; const offer = (v, g, want) => { if (v > top) { top = v; goal = g; a.want = want; } };
      if (best) offer(a.vis ? .62 : .5 - (now - mem.t) * .05, a.vis ? best : mem, a.vis ? 'fight' : 'hunt');
      const hp = near('health'); if (hp && u.hp < 85) offer((1 - u.hp / 100) * (.75 + s.sense * .6) - hp[1] / 1300, hp[0], 'heal');
      const gun = near('gun', (p) => !u.guns.some((g) => g.id === p.gun) && WEAPONS[p.gun].cls === 'heavy'); if (gun && !hasHeavy) offer(.3 + s.sense * .4 - gun[1] / 900, gun[0], 'arm');
      const pack = near('pack'); if (pack && dry) offer(.8 - pack[1] / 900, pack[0], 'supply');
      if (!goal) { if (!a.roam || dist(a.roam) < 40 || now > a.roamT) { const p = this.map.spawns[R() * this.map.spawns.length | 0]; a.roam = { x: p[0], y: p[1] }; a.roamT = now + 9; } goal = a.roam; a.want = 'roam'; } else a.roam = null;
      a.goal = goal;

      // which weapon, and how far away it wants to be
      if (best && a.swapT <= 0 && u.guns.length > 1 && R() < s.sense) { const me = this.fit(u.guns[u.slot], d), k = 1 - u.slot, it = this.fit(u.guns[k], d); if (it > me + .22 && !(u.reload > 0 && u.reload < .5)) { u.in.slot = k; a.swapT = 1.3; } }
      const w = WEAPONS[u.guns[u.slot].id]; a.range = 120 + (IDEAL[u.guns[u.slot].id] - 120) * s.sense; if (u.hp < 35) a.range *= 1 + s.sense * .7;
      if (u.bot === 'adaptive' && best === this.me && this.style.n > 3) a.range = this.style.range < 120 ? Math.max(a.range, Math.min(230, this.reachOf(w) * .8)) : this.style.range > 220 ? Math.min(a.range, 95) : a.range; // stay where the player is least used to fighting

      // danger: step out of clouds, away from ticking timers, and out of the path of slow heavy shots
      let bad = null; for (const b of this.bombs) if (b.k === 'timer' && Math.hypot(b.x - u.x, b.y - u.y) < 78) bad = b; for (const z of this.zones) if (z.by !== u && Math.hypot(z.x - u.x, z.y - u.y) < z.r + 6) bad = z;
      for (const q of this.urns) if (!q.dead && q.fuse && Math.hypot(q.x - u.x, q.y - u.y) < 70) bad = q;
      if (bad && R() < .25 + s.dodge) { a.fleeT = .35; a.fleeX = sign(u.x - bad.x) || 1; a.fleeUp = R() < .5; }
      for (const b of this.shots) {
        if (b.by === u || !(b.type === 'rocket' || b.type === 'lob' || b.type === 'disc' || b.w === 'needle')) continue; const dx = u.x - b.x, dy = u.y - b.y, q = Math.hypot(dx, dy), v = Math.hypot(b.vx, b.vy); if (q > 190 || (dx * b.vx + dy * b.vy) / (q * v + 1) < .9) continue;
        if (R() > s.dodge) continue; if (q < 80 && u.meleeCd <= 0 && s.sense > .7) { u.in.aim = Math.atan2(-dy, -dx); u.in.melee = true; } else { a.fleeT = .3; a.fleeX = R() < .5 ? -1 : 1; a.fleeUp = u.steam > 30; if (u.steam > 45 && s.dodge > .5) u.in.dash = true; } break;
      }
      // throwables: timer at someone behind cover or in a group, tea at someone holding still, jam behind it when leaving
      a.toss = null;
      if (best && u.throwCd <= 0 && R() < s.nade * s.tick * 4 && d < 250) {
        const crowd = this.units.filter((q) => q !== u && !q.dead && Math.hypot(q.x - best.x, q.y - best.y) < 60).length, slowT = Math.hypot(best.vx, best.vy) < 40;
        if (u.throws.jam && u.hp < 45 && a.want === 'heal' && d < 130) a.toss = 'jam'; else if (u.throws.timer && d > 85 && (!a.vis || crowd > 1 || R() < .4)) a.toss = 'timer'; else if (u.throws.tea && a.vis && d > 70 && (slowT || R() < .3)) a.toss = 'tea';
      }
      // an urn beside the target is worth a shot
      a.urn = null; if (a.vis && R() < s.sense * .6) for (const q of this.urns) if (!q.dead && Math.hypot(q.x - best.x, q.y - best.y) < 46 && Math.hypot(q.x - u.x, q.y - u.y) > 80 && this.clear(u.x, u.y, q.x, q.y)) { a.urn = q; break; }
      if (Math.abs(u.x - a.lx) + Math.abs(u.y - a.ly) < s.tick * 14 && a.moving) a.stuck++; else a.stuck = 0; a.lx = u.x; a.ly = u.y;
      if (a.stuck > 5) { a.fleeT = .45; a.fleeX = R() < .5 ? -1 : 1; a.fleeUp = true; a.stuck = 0; a.roam = null; }
    }

    steer(u, a, s, t) {
      const i = u.in, R = this.rnd; a.moving = false;
      if (a.fleeT > 0) { i.mx = a.fleeX; i.jet = a.fleeUp && u.steam > 8; return; }
      const d = t ? Math.hypot(t.x - u.x, t.y - u.y) : 999;
      if (a.want === 'fight' && t && a.vis && d < a.range * 1.3) { // hold the range, never stand still for long
        if (a.strafeT <= 0) { a.strafeT = .35 + R() * .75; a.strafe = R() < .5 ? -1 : 1; a.hop = R() < .2 + s.move * .35; a.rest = R() < .35 - s.dodge * .4; }
        const away = sign(u.x - t.x) || 1; i.mx = d < a.range * .6 && s.sense > .3 ? away : a.rest ? 0 : a.strafe * s.move;
        const nx = Math.floor((u.x + sign(i.mx) * 14) / T), ny = Math.floor(u.y / T); if (this.solid(nx, ny)) a.strafe = -sign(i.mx);
        i.jet = u.steam > 14 && ((a.hop && u.vy > -120) || (u.y > t.y + 24 && s.sense > .5 && u.steam > 40)); i.down = u.grate && t.y > u.y + 50; if (u.coyote > 0 && u.jetHeld) i.jet = false;
        return;
      }
      if (!a.goal) return; a.moving = true;
      const [gx, gy] = this.cell(a.goal.x, a.goal.y), [cx, cy] = this.cell(u.x, u.y), f = this.flow(gx, gy); let n = f[cy * W + cx];
      if (n < 0) { if (a.strafeT <= 0) { a.strafeT = .7; a.strafe = -a.strafe; } i.mx = a.strafe; i.jet = u.steam > 30; return; }
      if (n === 0) { i.mx = clamp((a.goal.x - u.x) / 8, -1, 1); a.moving = false; return; }
      // walk down the cost field and head for the furthest step that can be reached in a straight line
      let x = cx, y = cy, tx = cx, ty = cy; a.smash = null;
      for (let k = 0; k < 6 && n > 0; k++) {
        let px = x, py = y, v = n; for (let q = 0; q < 4; q++) { const nx = x + (q === 1 ? 1 : q === 2 ? -1 : 0), ny = y + (q === 0 ? -1 : q === 3 ? 1 : 0), c = f[ny * W + nx]; if (c >= 0 && c < v) { v = c; px = nx; py = ny; } }
        if (px === x && py === y) break; x = px; y = py; n = v;
        if (this.solid(x, y) || this.solid(x, y - 1)) { if (k < 3) a.smash = this.solid(x, y) ? [x, y] : [x, y - 1]; break; }
        if (k && !(this.clear(u.x - 5, u.y - 8, x * T + 3, y * T - 3) && this.clear(u.x + 5, u.y + 8, x * T + 13, y * T + 12))) break; tx = x; ty = y;
      }
      const dx = tx * T + 8 - u.x, dy = ty * T + 5 - u.y; i.mx = Math.abs(dx) > 3 ? clamp(dx / 7, -1, 1) * s.move : 0;
      if (dy < -5) { if (u.ground && u.steam < 50 && !this.lift[cy * W + cx]) a.wait = !a.vis; if (u.steam > 78) a.wait = false; i.jet = !a.wait && u.vy > -165; if (a.wait) i.mx *= .4; if (u.coyote > 0 && u.jetHeld) i.jet = false; }
      else { a.wait = false; i.down = dy > 8; i.jet = !u.ground && u.vy > 80 && dy < 9; }
      if (s.dodge > .5 && u.ground && Math.abs(dx) > 60 && u.steam > 92 && R() < .01) i.dash = true;
    }

    gunplay(u, a, s, t, dt) {
      const i = u.in, R = this.rnd, g = u.guns[u.slot], w = WEAPONS[g.id], turn = (to, k = 1) => { const df = angDiff(i.aim, to); i.aim += clamp(df, -s.turn * k * dt, s.turn * k * dt); return Math.abs(angDiff(i.aim, to)); };
      const arcTo = (x, y, v, grav) => { const q = Math.min(1.2, Math.hypot(x - u.x, y - u.y) / v); return Math.atan2(y - u.y - .5 * grav * q * q + 50 * q, x - u.x); };
      if (a.toss && t) { const m = a.vis ? t : a.mem.get(t.id), back = a.toss === 'jam'; if (!m) a.toss = null; else if (turn(back ? Math.atan2(u.y + 30 - u.y, t.x - u.x) : arcTo(m.x + (a.vis ? t.vx * .25 : 0), m.y, 330, 600), 1.6) < .12) { if (u.throws[a.toss]) u.throwSel = a.toss; i.toss = true; a.toss = null; } return; }
      if (t && !t.dead && a.vis) {
        a.see += dt; a.track += dt; const d = Math.hypot(t.x - u.x, t.y - u.y), at = a.urn && !a.urn.dead ? a.urn : t, q = w.speed ? d / (w.type === 'rocket' ? 430 : w.speed) * s.lead : 0;
        // aim settles while it can see you, and loosens again when you move fast or it is being hit
        a.jt -= dt; if (a.jt <= 0) { a.jt = .16 + R() * .2; a.j1 = (R() + R() + R() - 1.5) * 1.35; } a.j += (a.j1 - a.j) * Math.min(1, dt * 9);
        const err = s.err * (1 + Math.hypot(t.vx, t.vy) / 260 + (u.calm < .5 ? .6 : 0)) + s.shaky * Math.exp(-a.track / s.settle), ax = at.x + (at === t ? t.vx * q : 0), ay = at.y + (at === t ? t.vy * q * .7 - 1 : 0);
        const off = turn((w.type === 'lob' ? arcTo(ax, ay, 360, 560) : Math.atan2(ay - u.y - 1, ax - u.x)) + a.j * err), safe = !w.blast || d > w.blast + 6;
        a.burst -= dt; if (a.burst <= -s.off) a.burst = s.on * (.7 + R() * .6); const go = a.burst > 0 || w.charge || w.cd > .3;
        i.fire = go && safe && a.see > s.react && off < (w.type === 'flame' || w.type === 'arc' ? .4 : .1 + 8 / d) && d < this.reachOf(w);
        if (d < 34 && u.meleeCd <= 0 && R() < dt * (2 + s.sense * 9)) i.melee = true;
      } else {
        a.see = Math.max(0, a.see - dt); a.track = Math.max(0, a.track - dt * .6);
        if (a.smash) { const [x, y] = a.smash, sx = x * T + 8, sy = y * T + 8, off = turn(Math.atan2(sy - u.y, sx - u.x)), d = Math.hypot(sx - u.x, sy - u.y); if (off < .3 && d < 30 && u.meleeCd <= 0) i.melee = true; else if (off < .12 && !w.blast && d < 120) i.fire = true; }
        else if (t && a.mem.has(t.id)) { const m = a.mem.get(t.id); turn(Math.atan2(m.y - u.y, m.x - u.x), .6); } else if (Math.abs(u.vx) > 20) turn(u.vx > 0 ? -.05 : Math.PI + .05, .5);
        if (g.ammo < w.mag * (.25 + s.sense * .4) && !a.smash) i.reload = true;
      }
    }
  }

  /** Bots for a match. top: the highest level. Random: each bot takes that level or a lower one, with at least one at the top. */
  function rollBots(n, top, custom) {
    const used = {}, pick = (level) => { const l = NAMES[level], k = used[level] = (used[level] ?? (Math.random() * l.length | 0)) + 1; return { level, name: l[(k - 1) % l.length] + (k - 1 >= l.length * 2 ? ' II' : '') }; };
    const out = [];
    if (custom) { for (const l of LEVELS) for (let i = 0; i < (custom[l] || 0); i++) out.push(pick(l)); return out; }
    const t = LEVELS.indexOf(top); for (let i = 0; i < n; i++) { let k = t; if (i) { const roll = Math.random(); k = roll < .36 ? t : Math.random() * (t + 1) | 0; } out.push(pick(LEVELS[k])); }
    return out.sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
  }

  root.Engine = { World, WEAPONS, ORDER, THROWS, THROW_ORDER, LEVELS, LEVEL_KIND, SKILL, rollBots, T, W, H, TILES: { AIR, BRICK, PLATE, CRATE, GLASS, CRACK, GRATE }, TILE_HP, angDiff };
})(typeof window === 'undefined' ? globalThis : window);
