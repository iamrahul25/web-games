// Kettle Corps: checks the arena, then lets the bot levels play each other. `npm run check:kettle-corps`
import "../public/kettle-corps/engine.js";

const { World, rollBots, LEVELS, T, W } = globalThis.Engine;
let bad = 0;
const check = (ok, what) => { console.log(`${ok ? "ok  " : "FAIL"} ${what}`); if (!ok) bad++; };

// ---------- the arena ----------
const w0 = new World({ mode: "demo", bots: [], seed: 1 });
const inside = (x, y) => w0.solidPx(x, y) || w0.solidPx(x, y - 10);
check(w0.map.spawns.every(([x, y]) => !inside(x, y)), "no spawn point is inside a wall");
check(w0.pads.every((p) => !w0.solidPx(p.x, p.y)) && w0.urns.every((q) => !w0.solidPx(q.x, q.y)), "no pickup or urn is inside a wall");
{
  const from = w0.flow(40, 37), reach = (x, y) => { const [a, b] = w0.cell(x, y); return from[b * W + a] >= 0; };
  check(w0.map.spawns.every(([x, y]) => reach(x, y)) && w0.pads.every((p) => reach(p.x, p.y)), "every spawn and pickup can be reached");
}

// ---------- matches ----------
function play(levels, seed, seconds = 150, opts = {}) {
  const w = new World({ mode: "match", time: seconds, target: 0, seed, bots: levels.map((level, i) => ({ level, name: level + i })), ...opts });
  const r = { alive: 0, still: 0, walls: 0, shots: 0, ms: 0 }, at = w.units.map((u) => [u.x, u.y]), t0 = performance.now();
  for (let i = 0; i < seconds * 60; i++) {
    w.step(1 / 60);
    for (const e of w.events) if (e.t === "shot") r.shots++;
    w.events.length = 0;
    if (i % 240 === 239) w.units.forEach((u, j) => {
      if (!Number.isFinite(u.x + u.y + u.hp + u.vx + u.vy)) throw new Error(`${u.name} has a bad number`);
      if (!u.dead) { r.alive++; if (Math.hypot(u.x - at[j][0], u.y - at[j][1]) < 6) r.still++; if (w.solidPx(u.x, u.y)) r.walls++; }
      at[j] = [u.x, u.y];
    });
  }
  r.ms = performance.now() - t0; r.w = w;
  return r;
}
const key = (w) => w.units.map((u) => `${u.kills}/${u.deaths}/${u.x.toFixed(3)}`).join();
check(key(play(["easy", "hard", "elite"], 9, 30).w) === key(play(["easy", "hard", "elite"], 9, 30).w), "the same seed plays the same match");

// Each level meets the one below it, four against four, all for themselves.
for (let l = 1; l < 4; l++) {
  let hi = 0, lo = 0, hd = 0, ld = 0;
  for (let seed = 1; seed <= 6; seed++) for (const u of play([...Array(4).fill(LEVELS[l]), ...Array(4).fill(LEVELS[l - 1])], seed).w.units) { if (u.bot === LEVELS[l]) { hi += u.kills; hd += u.deaths; } else { lo += u.kills; ld += u.deaths; } }
  check(hi > lo * 1.25 && hd < ld, `${LEVELS[l]} beats ${LEVELS[l - 1]}: ${hi} kills and ${hd} deaths against ${lo} and ${ld}`);
}

// A swarm stays busy, unstuck and fast enough.
{
  const r = play(rollBots(20, "adaptive").map((b) => b.level), 4, 120);
  const kills = r.w.units.reduce((s, u) => s + u.kills, 0);
  check(kills > 60 && r.shots > 600, `a swarm of 20 fights: ${kills} kills, ${r.shots} shots`);
  check(r.still / r.alive < .06, `bots keep moving: ${(100 * r.still / r.alive).toFixed(1)}% stood still for four seconds`);
  check(r.walls === 0, "nobody ends up inside a wall");
  check(r.ms / 7200 < 4, `one step of a 20-bot match takes ${(r.ms / 7200).toFixed(2)} ms`);
}

// Adaptive bots: a strong stand-in player pushes them up, a weak one lets them ease off.
{
  const form = (skill) => {
    let sum = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const w = new World({ mode: "match", time: 180, target: 0, seed, player: { name: "P", coat: "coral", guns: ["ticker", "pepper"] }, bots: Array.from({ length: 5 }, (_, i) => ({ level: "adaptive", name: "A" + i })) });
      const me = w.me; me.bot = skill; me.ai = { skill: LEVELS.indexOf(skill), t: 0, s: null, mem: new Map(), j: 0, j1: 0, jt: 0, see: 0, track: 0, burst: 0, strafe: 1, strafeT: 0, swapT: 0, fleeT: 0, smashT: 0, stuck: 0, lx: 0, ly: 0, range: 140 };
      for (let i = 0; i < 180 * 60; i++) { w.step(1 / 60); w.events.length = 0; }
      sum += w.form;
    }
    return sum / 4;
  };
  const weak = form("easy"), strong = form("elite");
  check(strong > weak + .5, `adaptive settles at ${weak.toFixed(2)} for a weak player and ${strong.toFixed(2)} for a strong one (0 easy to 3 elite)`);
}
void T;
console.log(bad ? `\n${bad} failed` : "\nAll good");
process.exit(bad ? 1 : 0);
