// Bot brain. A bot imagines flicks with the real physics, picks the best one it found,
// then performs it with a human-like wobble. `skill` (0..1) controls all of that.
import { copyWorld, scratchWorld, flick, settle, edgeDistance } from './physics.js';

export const LEVEL_SKILL = { easy: 0.1, medium: 0.4, hard: 0.7, elite: 1 };

const sim = scratchWorld(), sim2 = scratchWorld();
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.0;

function judge(w, me, opp, caution) {
  const a = w.bodies[me], b = w.bodies[opp];
  if (!b.alive) return a.alive ? 1000 + Math.min(120, edgeDistance(a, w)) : -150 * caution;
  if (!a.alive) return -1000 * caution;
  const theirs = Math.min(edgeDistance(b, w), 260);
  const mine = Math.min(edgeDistance(a, w), 200);
  return (w.hit ? 40 : 0) - theirs + mine * 0.6 * caution;
}

function tryShot(world, me, opp, s, caution) {
  copyWorld(sim, world);
  flick(sim.bodies[me], s.dir, s.power, s.c);
  settle(sim, 480);
  return judge(sim, me, opp, caution);
}

function randomShot(world, me, opp) {
  const a = world.bodies[me], b = world.bodies[opp];
  const along = (Math.random() * 2 - 1) * b.hl;
  const tx = b.x + Math.cos(b.a) * along, ty = b.y + Math.sin(b.a) * along;
  return {
    dir: Math.atan2(ty - a.y, tx - a.x) + gauss() * 0.12,
    power: 0.35 + Math.random() * 0.65,
    c: Math.random() < 0.45 ? gauss() * 0.3 : Math.random() * 1.8 - 0.9,
  };
}

/** Generator: yields between imagined shots so the game can spread the work over many frames. */
export function* think(world, me, opp, skill) {
  const s = clamp(skill, 0, 1);
  const caution = clamp(0.25 + s * 1.1, 0, 1);
  const tries = Math.round(3 + s * s * 85);
  const pool = [];
  for (let i = 0; i < tries; i++) {
    const shot = randomShot(world, me, opp);
    shot.score = tryShot(world, me, opp, shot, caution);
    pool.push(shot);
    yield;
  }
  pool.sort((p, q) => q.score - p.score);

  // Strong bots polish their best ideas.
  const polish = Math.round(s * s * 36);
  for (let i = 0; i < polish; i++) {
    const base = pool[i % Math.min(3, pool.length)];
    const shot = {
      dir: base.dir + gauss() * 0.05,
      power: clamp(base.power + gauss() * 0.1, 0.1, 1),
      c: clamp(base.c + gauss() * 0.2, -1, 1),
    };
    shot.score = tryShot(world, me, opp, shot, caution);
    // A shot that also works when slightly off is worth more than a lucky one.
    if (shot.score > 900) {
      shot.dir += 0.012;
      shot.score = (shot.score + tryShot(world, me, opp, shot, caution)) / 2;
      shot.dir -= 0.012;
    }
    pool.push(shot);
    yield;
  }
  pool.sort((p, q) => q.score - p.score);
  let best = pool[0];

  // The best bots also ask "what can they do to me next?"
  if (s > 0.8 && best.score < 900) {
    let bestNet = -Infinity;
    for (const shot of pool.slice(0, 5)) {
      copyWorld(sim, world);
      flick(sim.bodies[me], shot.dir, shot.power, shot.c);
      settle(sim, 480);
      if (!sim.bodies[me].alive) continue;
      copyWorld(sim2, sim);
      let danger = 0;
      for (let i = 0; i < 8; i++) {
        const reply = tryShot(sim2, opp, me, randomShot(sim2, opp, me), 1);
        if (reply > 900) danger++;
        yield;
      }
      const net = shot.score - danger * 45;
      if (net > bestNet) { bestNet = net; best = shot; }
    }
  }

  const wobble = Math.pow(1 - s, 1.25);
  return {
    dir: best.dir + gauss() * (0.012 + 0.3 * wobble),
    power: clamp(best.power + gauss() * (0.02 + 0.3 * wobble), 0.12, 1),
    c: clamp(best.c + gauss() * (0.03 + 0.5 * wobble), -1, 1),
  };
}

/** Run a whole think() at once (tests). */
export function thinkNow(world, me, opp, skill) {
  const g = think(world, me, opp, skill);
  let r = g.next();
  while (!r.done) r = g.next();
  return r.value;
}

/**
 * Adaptive difficulty. After each round, nudge the bot's skill so the player wins a bit more
 * than half the time. Runs of the same result move it faster.
 */
export const TARGET_WIN = 0.56;
export function adapt(state, playerWon) {
  const rounds = (state.rounds || 0) + 1;
  const run = playerWon ? Math.max(1, (state.run || 0) + 1) : Math.min(-1, (state.run || 0) - 1);
  const speed = Math.max(0.09, 0.22 - rounds * 0.012) * (Math.abs(run) >= 3 ? 1.6 : 1);
  const skill = clamp((state.skill ?? 0.3) + speed * ((playerWon ? 1 : 0) - TARGET_WIN), 0, 1);
  return { skill, rounds, run };
}
