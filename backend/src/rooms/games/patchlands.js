// Patchlands online: a match in real time. The world is the game's own (../rules/ is copied from public/ by
// `npm run gen:games`). It runs here, for everyone. A page sends where its player steers to, and gets a frame 15 times a
// second: where every spool is, and what changed on the mat. Its copy of the world follows that (public/patchlands/follow.js).
import { ALIVE, BOT, STEP, ZIPS } from "../rules/patchlands/follow.js";
import { brainOf, FABRIC_COUNT, levelOf, MODES, NAMES, STYLES, World, WORN } from "../rules/patchlands/world.js";

/** Spools on the mat. Bots take the places without a person. */
const SPOOLS = 12;
const LEVELS = ["easy", "medium", "hard", "elite"];
const MINUTES = [2, 3, 5];
/** Seconds before everyone may move. */
const INTRO = 3;
const ticks = (seconds) => Math.round(seconds / STEP);

class Mat {
  constructor(level, random) {
    this.world = new World({ random, log: [] });
    this.world.mode = MODES[level];
    Object.assign(this, { level, k: 0, ends: 0, seats: [], worn: [], steered: [] });
  }
  /** For the database and for pages. What a bot was thinking and what was just steered is not worth keeping. */
  toJSON() {
    const { level, k, ends, seats, worn } = this;
    return { level, k, ends, seats, worn, world: this.world.pack() };
  }
  spool(chair) { return this.world.players[this.seats[chair] - 1]; }
}
/** The bot that steers for someone who is away. */
const standIn = (g) => brainOf(Math.min(5, g.level + 2));

export const patchlands = {
  max: WORN.length,
  /** One person can start: friends come in while the match runs, and take a bot's place. */
  min: 1,
  /** Runs by the clock, not turn by turn. `tick`: milliseconds. `every`: ticks to a frame. */
  live: { tick: STEP * 1000, every: 2 },
  options: (o) => ({ level: LEVELS.includes(o.level) ? o.level : "medium", minutes: MINUTES.includes(o.minutes) ? o.minutes : 3 }),

  start({ chairs, options, random }) {
    const g = new Mat(LEVELS.indexOf(options.level), random), { world } = g;
    const shuffled = (list) => list.map((v) => [random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
    const names = shuffled(NAMES), rest = Array.from({ length: FABRIC_COUNT }, (_, i) => i).filter((i) => !WORN.includes(i));
    // Bots wear what no person can get, and only then what is left of the others, from the end.
    const spare = [...shuffled(rest), ...WORN.slice(chairs).reverse()];
    for (let i = 0; i < SPOOLS; i++) {
      const person = i < chairs;
      const p = world.add({ name: names[i], person, brain: person ? null : brainOf(levelOf(world.mode.mix, random), STYLES[i % 4]) });
      g.worn.push(person ? WORN[i] : spare.shift());
      if (person) g.seats.push(p.id);
      world.spawn(p);
      p.go = INTRO;
    }
    world.addDrop();
    world.addDrop();
    world.log.length = 0;
    g.ends = ticks(INTRO + options.minutes * 60);
    return g;
  },
  /** Someone comes in during the match, on this chair: a new one, or one that was left. */
  join(g, chair) {
    const { world } = g, look = WORN[chair];
    let id = g.seats[chair];
    if (!id) {
      const bots = world.players.filter((p) => !g.seats.includes(p.id));
      id = (bots.find((p) => g.worn[p.id - 1] === look) ?? bots.at(-1)).id;
      g.seats[chair] = id;
    }
    const p = world.players[id - 1], had = g.worn.indexOf(look);
    world.die(p, null, "left");
    if (had >= 0) g.worn[had] = g.worn[id - 1];
    g.worn[id - 1] = look;
    Object.assign(p, { person: true, brain: null, kills: 0, back: world.T + 0.5 });
    g.steered[chair] = null;
    world.log.push(["n", id, chair, [...g.worn]]);
  },
  /** False when this isn't something a page sends. */
  steer(g, chair, seq, angle) {
    if (!Number.isInteger(seq) || typeof angle !== "number" || !Number.isFinite(angle)) return false;
    const p = g.spool(chair);
    if (!p.brain) p.ta = Math.atan2(Math.sin(angle), Math.cos(angle));
    g.steered[chair] = { seq, k: g.k };
    return true;
  },
  /** @param auto (chair) => a bot steers for them */
  tick(g, auto) {
    g.seats.forEach((_, i) => {
      const p = g.spool(i), bot = auto(i);
      if (bot !== Boolean(p.brain)) p.brain = bot ? standIn(g) : null;
    });
    g.world.tick(STEP);
    g.k++;
  },
  /** What changed since the last frame, the same for every page. */
  frame(g) {
    const { world, k } = g, p = [], e = world.log.splice(0);
    for (const q of world.players) p.push(Math.round(q.x * 100), Math.round(q.z * 100), Math.round(q.a * 100), (q.alive ? ALIVE : 0) | (q.zip > world.T ? ZIPS : 0) | (q.person && q.brain ? BOT : 0));
    const a = g.seats.map((_, i) => [g.steered[i]?.seq ?? 0, g.steered[i] ? k - g.steered[i].k : 0, Math.max(0, ticks(g.spool(i).go - world.T))]);
    return { k, p, a, e };
  },
  /** A mat from the database. */
  revive(data, random) {
    const g = new Mat(data.level, random), { world } = g;
    for (const p of data.world.players) world.add({ name: p.name, person: p.person, brain: p.lv ? brainOf(p.lv) : null });
    world.unpack(data.world);
    world.log.length = 0;
    return Object.assign(g, { k: data.k, ends: data.ends, seats: data.seats, worn: data.worn });
  },
  view: (g) => g.toJSON(),
  turn: () => [],
  /** Each chair's place among the people, when the time is up: whoever holds more land is ahead, then who snipped more. */
  over(g) {
    if (g.k < g.ends) return null;
    const all = g.seats.map((_, i) => [g.world.count[g.seats[i]], g.spool(i).kills]);
    return all.map(([land, kills]) => all.filter(([l, n]) => l > land || (l === land && n > kills)).length);
  },
  time: (g) => Math.round((g.ends - g.k) * STEP * 1000),
  intro: 0,
};
