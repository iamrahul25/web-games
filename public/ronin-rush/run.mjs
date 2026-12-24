// Distances are in world units. The clock advances at 120 Hz regardless of display rate.
export const STEP = 1 / 120;
export const MODES = ['Easiest', 'Easy', 'Medium', 'Hard', 'Difficult'];
const START = [305, 365, 430, 505, 575];
const TOP = [425, 515, 610, 695, 785];
const REST = [1.97, 1.66, 1.38, 1.17, 0.98];
const WIDTH = { spikes: 72, gate: 104, wheel: 62, blades: 84, wall: 54, stakes: 126, fire: 50, wave: 62 };
export const ZONES = ['Petal Shrine', 'Moonlit Keep', 'Mist Valley'];
export const LOOKS = [
  { name: 'Crimson', color: '#e52612', trim: '#981708', target: 0, stat: 'coins', goal: 'Starting outfit' },
  { name: 'Glacier', color: '#00d9fc', trim: '#1164c6', target: 30, stat: 'coins', goal: 'Collect 30 coins' },
  {
    name: 'Sunblade',
    color: '#ffd433',
    trim: '#d2620c',
    target: 4,
    stat: 'chain',
    goal: 'Chain 4 perfect trails',
  },
  { name: 'Jade spirit', color: '#39ee97', trim: '#00957d', target: 1, stat: 'wins', goal: 'Defeat an Oni' },
  { name: 'Eclipse', color: '#cc88ff', trim: '#7626e6', target: 9, stat: 'gems', goal: 'Grab 9 sky gems' },
];
const OPENINGS = [
  ['sky', 'gate', 'wall'],
  ['wheel', 'gate', 'spikes', 'wall'],
  ['spikes', 'wall', 'gap', 'blades'],
  ['gap', 'blades', 'sky'],
];
const PATTERNS = [
  ['stakes', 'gate', 'spikes'],
  ['wall', 'gap', 'blades'],
  ['gate', 'wheel', 'gate'],
  ['chasm', 'wheel', 'wall'],
  ['blades', 'stakes', 'gap'],
  ['wheel', 'spikes', 'wall', 'gate'],
  ['wall', 'stakes', 'blades', 'chasm'],
  ['gate', 'spikes', 'gate', 'stakes'],
  ['sky', 'wall', 'blades'],
  ['wheel', 'gate', 'sky'],
];

const whole = (n) => (Number.isSafeInteger(n) && n > 0 ? n : 0);

/** The totals over every copy of the save, one for each device that played. */
export function addUp(save) {
  const copies = Object.values(save.earned);
  for (const stat of ['coins', 'gems', 'wins']) save[stat] = copies.reduce((sum, copy) => sum + copy[stat], 0);
}

export function bank(save, run) {
  const bests = run.rush ? save.rushBests : save.bests;
  bests[run.mode] = Math.max(bests[run.mode], run.meters);
  const mine = (save.earned[save.me] ||= { coins: 0, gems: 0, wins: 0 });
  for (const stat of ['coins', 'gems', 'wins']) mine[stat] += run[stat];
  addUp(save);
  save.chain = Math.max(save.chain, run.bestChain);
  save.attempts++;
}

export function readSave(data) {
  let value;
  try {
    value = JSON.parse(data);
  } catch {
    /* use defaults */
  }
  const earned = {};
  for (const [id, copy] of Object.entries(value?.earned ?? {}))
    earned[id] = { coins: whole(copy?.coins), gems: whole(copy?.gems), wins: whole(copy?.wins) };
  const progress = {
    bests: MODES.map((_, i) => whole(value?.bests?.[i])),
    rushBests: MODES.map((_, i) => whole(value?.rushBests?.[i])),
    coins: whole(value?.coins),
    wins: whole(value?.wins),
    gems: whole(value?.gems),
    chain: whole(value?.chain),
    attempts: whole(value?.attempts),
    look: whole(value?.look),
    mode: MODES[value?.mode] && Number.isInteger(value.mode) ? value.mode : 2,
    sound: value?.sound !== false,
    me: typeof value?.me === 'string' ? value.me : '',
    chose: whole(value?.chose),
    earned,
  };
  if (Object.keys(earned).length) addUp(progress);
  const selected = LOOKS[progress.look];
  if (!selected || progress[selected.stat] < selected.target) progress.look = 0;
  return progress;
}

export class Run {
  constructor(mode, event = () => {}, random = Math.random, options = {}) {
    this.mode = mode;
    this.event = event;
    this.random = random;
    this.x = this.y = this.vy = this.time = this.stride = 0;
    this.speed = START[mode];
    this.jumps = this.jumpQueue = this.slide = this.cool = this.dash = 0;
    this.grace = this.safe = this.landing = this.falling = 0;
    this.grounded = true;
    this.over = '';
    this.coins = this.charge = this.cleared = 0;
    this.chain = this.bestChain = 0;
    this.shield = mode === 0;
    this.objects = [];
    this.gold = [];
    this.rush = !!options.rush;
    this.look = LOOKS[options.look] || LOOKS[0];
    this.focus = 100;
    this.slow = this.gems = this.wins = this.parries = this.encounters = 0;
    this.jewels = [];
    this.duels = [];
    this.boss = null;
    this.zone = (options.attempts || 0) % ZONES.length;
    this.transition = 0;
    this.queue = this.rush ? [] : [...OPENINGS[(options.attempts || 0) % OPENINGS.length]];
    this.next = this.speed * (this.rush ? 2.65 : 2.95 - 0.18 * mode);
    this.sinceFight = 0;
    this.firstFight = true;
    this.pattern = -1;
    this.fill();
  }

  get meters() {
    return Math.floor(this.x / 22);
  }

  pace(x) {
    return START[this.mode] + (TOP[this.mode] - START[this.mode]) * (1 - Math.exp(-x / 32000));
  }

  fight() {
    const start = this.next,
      v = this.pace(start);
    const attacks =
      this.encounters === 0
        ? ['fire', 'wave', 'fire', 'fire']
        : this.random() < 0.5
          ? ['wave', 'fire', 'fire', 'wave', 'fire']
          : ['fire', 'fire', 'wave', 'fire'];
    const target = (this.encounters + 1) % 3 === 0 ? 3 : 2;
    if (target === 3) attacks.splice(2, 0, 'wave', 'fire');
    const duel = {
      start,
      arrival: start - 2.05 * v,
      hits: 0,
      target,
      number: ++this.encounters,
      lastHit: -10,
      complete: false,
    };
    this.duels.push(duel);
    for (const kind of attacks) {
      const speed = this.pace(this.next);
      this.objects.push({
        kind,
        x: this.next,
        speed,
        width: WIDTH[kind],
        action: kind === 'fire' ? 'dash' : 'slide',
        duel,
      });
      duel.end = this.next;
      this.next +=
        speed * Math.max(1.18, 2.12 - this.mode * 0.145 - this.encounters * 0.045 + this.random() * 0.16);
    }
    this.next = duel.end + v * (this.rush ? 3.25 : 2.12);
    this.sinceFight = 0;
    this.firstFight = false;
  }

  get timeScale() {
    return this.slow > 0 ? 0.5 : 1;
  }

  energy(n) {
    if (!this.slow) this.focus = Math.min(100, this.focus + n);
  }

  fill() {
    // Keep the course after the fight open. A quick victory skips any unused attacks.
    if (this.duels.length && this.x < this.duels.at(-1).end + 60) return;
    while (this.next < this.x + 2600) {
      if (!this.queue.length) {
        if (this.rush || this.firstFight || this.sinceFight >= 7) {
          this.fight();
          return;
        }
        this.pattern = (this.pattern + 1 + Math.floor(this.random() * (PATTERNS.length - 1))) % PATTERNS.length;
        this.queue.push(...PATTERNS[this.pattern]);
      }
      let kind = this.queue.shift();
      const x = this.next,
        v = this.pace(x);
      // One aerial reset per gem lets skilled players skip both low hazards.
      const sky = kind === 'sky';
      if (sky) {
        kind = 'spikes';
        this.queue.unshift('skyEnd');
        for (let i = 0; i < 3; i++) this.jewels.push({ x: x + i * v * 0.66, y: 280, taken: false });
      }
      const skyEnd = kind === 'skyEnd';
      if (skyEnd) kind = 'wheel';
      const width =
        kind === 'chasm'
          ? v * 0.91
          : kind === 'gap'
            ? v * (0.33 + 0.022 * this.mode + 0.05 * this.random())
            : WIDTH[kind];
      const action =
        kind === 'chasm'
          ? 'double'
          : kind === 'wall'
            ? 'dash'
            : ['gate', 'blades'].includes(kind)
              ? 'slide'
              : 'jump';
      const obstacle = {
        kind,
        x,
        width,
        action,
        broken: false,
        passed: false,
        gap: kind === 'gap' || kind === 'chasm',
        collected: 0,
      };
      this.objects.push(obstacle);
      // Gold traces the intended route, with a clear landing before the next takeoff.
      for (let i = -2; i <= 2; i++) {
        const y =
          action === 'double'
            ? [138, 194, 226, 287, 271][i + 2]
            : action === 'jump'
              ? 172 - i * i * 26
              : action === 'slide'
                ? 21
                : 46;
        this.gold.push({
          x: x + i * Math.max(39, v * (action === 'double' ? 0.19 : 0.16)),
          y,
          taken: false,
          obstacle,
        });
      }
      const density = 1 - 0.16 * Math.min(1, x / 38000);
      const pause = REST[this.mode] * density + this.random() * 0.33;
      const space = Math.max(pause, kind === 'chasm' ? 1.52 : kind === 'gap' ? 1.05 : 0.89);
      const extra = this.firstFight ? 0.17 : this.queue.length === 0 ? 0.32 : 0;
      const interval = space + extra + (kind === 'wall' ? 0.24 : 0) + (this.queue[0] === 'chasm' ? 0.28 : 0);
      this.next += v * (sky ? 1.32 : Math.max(interval, skyEnd ? 1.52 : 0, this.queue[0] === 'sky' ? 1.4 : 0));
      this.sinceFight++;
      if (!this.queue.length && (this.firstFight || this.sinceFight >= 7)) this.next += v * 1.18;
    }
  }

  action(type) {
    if (this.over || this.falling) return;
    if (type === 'focus' && this.focus === 100 && !this.slow) {
      this.focus = 0;
      this.slow = 1.6;
      this.event('focus');
    } else if (type === 'jump') {
      if (!this.grounded && this.grace <= 0 && this.jumps >= 2) {
        this.jumpQueue = 0.115;
        return;
      }
      this.jumps = this.grounded || this.grace > 0 ? 1 : 2;
      this.grounded = false;
      this.slide = this.jumpQueue = this.grace = 0;
      this.vy = this.jumps === 1 ? 770 : 680;
      this.event(this.jumps === 1 ? 'jump' : 'double');
    } else if (type === 'slide') {
      this.slide = 0.69;
      if (!this.grounded) this.vy = -1100;
      this.event('slide');
    } else if (type === 'dash' && this.cool <= 0) {
      this.dash = 0.32;
      this.cool = 1.04;
      this.event('dash');
    }
  }

  damage(kind) {
    if (this.safe > 0 || this.over) return;
    if (this.shield) {
      this.shield = false;
      this.charge = 0;
      this.safe = 1.1;
      this.event('save');
      if (kind === 'gap') {
        this.y = 0;
        this.jumps = 1;
        this.vy = 650;
        this.grounded = false;
      }
    } else if (kind === 'gap') {
      this.falling = 0.28;
    } else {
      this.over = kind;
    }
  }

  step() {
    if (this.over) return;
    const dt = STEP;
    this.time += dt;
    if (this.falling) {
      this.y -= dt * 950;
      this.falling -= dt;
      if (this.falling <= 0) this.over = 'gap';
      return;
    }
    this.speed = this.pace(this.x);
    this.x += this.speed * dt * (this.dash > 0 ? 1.64 : 1);
    this.stride += dt * (13 + this.speed * 0.016);
    for (const timer of ['dash', 'cool', 'slide', 'safe', 'grace', 'jumpQueue', 'landing', 'slow', 'transition']) {
      if (this[timer] > 0) this[timer] = Math.max(0, this[timer] - dt);
    }
    this.fill();
    const duel = this.duels[0];
    if (duel && this.x >= duel.arrival) {
      if (!this.boss) {
        this.boss = duel;
        this.event('warning');
      }
      if (this.x > duel.end + this.speed * 0.86) {
        this.duels.shift();
        this.boss = null;
        this.zone = (this.zone + 1) % ZONES.length;
        this.transition = 1.15;
        this.event('zone');
      }
    }
    while (this.objects[0]?.x < this.x - 1250) this.objects.shift();
    while (this.gold[0]?.x < this.x - 40) {
      if (!this.gold.shift().taken) this.chain = 0;
    }
    const gap = this.objects.some((o) => o.gap && Math.abs(o.x - this.x) < o.width / 2 - 9);
    if (this.grounded && gap) {
      this.grounded = false;
      this.grace = 0.108;
      this.vy = 0;
    }
    if (!this.grounded) {
      this.vy -= 2000 * dt;
      this.y += this.vy * dt;
      if (this.y <= 0 && !gap && this.y >= -32 && this.vy < 0) {
        this.y = this.vy = this.jumps = 0;
        this.grounded = true;
        this.landing = 0.12;
        this.event('land');
        if (this.jumpQueue) this.action('jump');
      } else if (this.y < -32) {
        this.damage('gap');
        if (this.safe > 0 && this.y < -32) this.y = 0;
      }
    }

    const height = this.slide > 0 ? 33 : 79;
    while (this.jewels[0]?.x < this.x - 80) this.jewels.shift();
    for (const jewel of this.jewels) {
      if (
        jewel.taken ||
        Math.abs(jewel.x - this.x) > 39 ||
        this.y + height < jewel.y - 24 ||
        this.y > jewel.y + 25
      )
        continue;
      jewel.taken = true;
      this.gems++;
      this.coins += 5;
      this.jumps = 1;
      this.energy(25);
      this.event('gem');
    }
    for (const coin of this.gold) {
      if (coin.taken || Math.abs(coin.x - this.x) > 32) continue;
      if (coin.y < this.y - 22 || coin.y > this.y + height + 23) continue;
      coin.taken = true;
      this.coins++;
      this.energy(2);
      this.event('coin');
      if (++coin.obstacle.collected === 5) {
        this.bestChain = Math.max(this.bestChain, ++this.chain);
        this.energy(8);
        this.event('perfect');
      }
      if (!this.shield && ++this.charge === 12) {
        this.shield = true;
        this.event('shield');
      }
    }
    for (const o of this.objects) {
      const dx = o.x - this.x;
      if (o.passed || dx > o.width / 2 + 10) continue;
      if (dx < -o.width / 2 - 10) {
        o.passed = true;
        this.cleared++;
        continue;
      }
      if (o.broken || o.gap || o.duel?.complete) continue;
      if (o.duel) {
        if (o.kind === 'wave') {
          if (this.y + height > 46 && this.y < 125) this.damage('wave');
        } else if (this.y < 73) {
          if (!this.dash) this.damage('fire');
          else {
            o.broken = true;
            o.duel.lastHit = this.time;
            this.cool = 0.32;
            this.parries++;
            this.energy(20);
            this.event('parry');
            if (++o.duel.hits === o.duel.target) {
              o.duel.complete = true;
              o.duel.end = o.x;
              this.objects.length = this.objects.indexOf(o) + 1;
              this.next = o.x + this.speed * (this.rush ? 3.4 : 2.32);
              this.wins++;
              this.coins += 15;
              this.shield = true;
              this.event('win');
            }
          }
        }
        continue;
      }
      const hit =
        o.kind === 'wall'
          ? this.y < 330
          : o.kind === 'gate'
            ? this.y + height > 49 && this.y < 300
            : o.kind === 'blades'
              ? this.y + height > 47 && this.y < 113
              : this.y < (o.kind === 'wheel' ? 64 : 46);
      if (!hit) continue;
      if (this.dash > 0 && o.kind !== 'gate') {
        o.broken = true;
        this.cool = 0.4;
        this.event('break');
      } else this.damage(o.kind);
    }
  }
}
