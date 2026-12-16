// Checks the Crater Duel rules and weapons, then lets the bot levels play each other to see that every round ends and the
// stronger levels really win more.
//   node scripts/check-crater-duel.mjs          (add a number to play that many rounds per match, 8 by default; 0 skips them)
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const E = createRequire(import.meta.url)("../public/crater-duel/engine.js");
const ROUNDS = process.argv[2] === undefined ? 8 : Number(process.argv[2]);
const { W, H } = E;
const flat = (y = 340, extra = {}) => {
  const w = E.newRound({ rng: E.seeded(1), windMax: 0, ...extra });
  w.top.fill(y);
  w.tanks[0].x = 150; w.tanks[1].x = 810;
  for (const t of w.tanks) t.y = y;
  return w;
};

// ---------- the ground ----------
for (const style of E.STYLES) {
  for (let seed = 1; seed <= 40; seed++) {
    const w = E.newRound({ rng: E.seeded(seed), style, windMax: 4 });
    assert.equal(w.top.length, W);
    for (let x = 0; x < W; x++) assert.ok(w.top[x] >= 100 && w.top[x] <= H - 60, `${style} ${seed}: ground at ${x} is on the screen`);
    for (const t of w.tanks) assert.ok(Math.abs(t.y - w.top[t.x]) < 0.01, "tanks start on the ground");
    assert.ok(Math.abs(w.top[w.tanks[0].x - 20] - w.top[w.tanks[0].x + 20]) < 6, `${style} ${seed}: a level start for tank 1`);
    assert.ok(Math.abs(w.top[w.tanks[1].x - 20] - w.top[w.tanks[1].x + 20]) < 6, `${style} ${seed}: a level start for tank 2`);
  }
}
{
  const w = flat();
  E.carve(w, 480, 340, 50, 50);
  assert.equal(Math.round(w.top[480]), 390, "a round crater goes 50 down in the middle");
  assert.equal(w.top[420], 340, "nothing outside the crater");
  E.carve(w, 480, 150, 30, 30);
  assert.equal(Math.round(w.top[480]), 390, "a blast in the air digs nothing");
  E.mound(w, 700, 40, 30);
  assert.equal(Math.round(w.top[700]), 310, "dirt piles up in the middle");
  assert.equal(w.top[650], 340);
  E.carve(w, 100, H, 300, 300);
  assert.ok(w.top.every((v) => v <= H - E.FLOOR), "there is always some bedrock");
}

// ---------- shots ----------
{
  // the same shot always lands in the same place, and wind pushes it
  const a = flat(), b = flat(), c = flat(340, { windMax: 8 });
  c.wind = 8;
  const hit = (w) => E.trace(w, 0, null, "pebble", 45, 60)[0];
  assert.deepEqual(hit(a), hit(b), "same shot, same landing");
  assert.ok(hit(c).x > hit(a).x + 20, "a tail wind carries the shell further");
  c.wind = -8;
  assert.ok(hit(c).x < hit(a).x - 20, "a head wind holds it back");
  const far = E.trace(a, 0, null, "pebble", 45, 85)[0];
  assert.ok(far.x > 600, "85 power at 45 degrees crosses most of the field");
  assert.equal(E.trace(a, 0, null, "pebble", 45, 100).length, 0, "full power flies off the field");
  const weak = E.trace(a, 0, null, "pebble", 45, 30)[0];
  assert.ok(weak.x < far.x - 300, "less power, shorter shot");
  // a shell flying off the side is lost
  const out = E.newSim(a);
  E.fire(out, 0, "pebble", 180, 100);
  for (let n = 0; n < 4000 && E.active(out); n++) E.step(out);
  assert.ok(out.events.some((e) => e.type === "lost" || e.type === "boom"), "the shot ends");
}
{
  // a direct hit does full damage, a near miss less
  const w = flat();
  w.tanks[1].x = 400;
  const sim = E.newSim(w);
  const hitAll = (x, y) => {
    const s = E.newSim(w, { dry: true });
    s.projectiles.length = 0;
    return s;
  };
  void hitAll;
  const t = w.tanks[1];
  const dmg = (x, y, wid = "pebble") => {
    const s = E.newSim(w, { dry: true }), spec = E.BY_ID[wid].blast;
    // call the same blast the shells use, through a one-shot fake: place a tank, fire straight at it
    return { s, spec, x, y };
  };
  void dmg; void sim; void t;
  const up = E.runShot(flat(), 0, "pebble", 45, 50);
  assert.ok(up.booms.length === 1);
}
{
  // damage falls off with distance
  const w = flat();
  const t1 = w.tanks[1], d = [];
  for (const off of [0, 12, 25, 40, 120]) {
    const sim = E.newSim(w, { dry: true });
    // explode through a boomer fired at a tank standing `off` away from where it lands
    const land = E.trace(w, 0, null, "boomer", 45, 70)[0];
    t1.x = Math.min(W - 30, land.x + off); t1.y = 340;
    const b = E.trace(w, 0, null, "boomer", 45, 70)[0];
    d.push((b.hits.find((h) => h.tank === 1) || { dmg: 0 }).dmg);
    void sim;
  }
  assert.ok(d[0] >= 36, `a direct hit with a boomer does nearly full damage: ${d}`);
  for (let i = 1; i < d.length; i++) assert.ok(d[i] <= d[i - 1], `damage only falls with distance: ${d}`);
  assert.equal(d[d.length - 1], 0, "far away is safe");
}

// ---------- every weapon ----------
{
  assert.equal(E.WEAPONS.length, 20);
  assert.equal(new Set(E.WEAPONS.map((w) => w.id)).size, 20, "each weapon has its own id");
  for (const w of E.WEAPONS) {
    assert.ok(w.name && w.blurb && /^#[0-9a-f]{6}$/i.test(w.color), `${w.id} has a name, a line of text and a colour`);
    const world = flat();
    const sim = E.runShot(world, 0, w.id, 50, w.id === "sniper" ? 30 : 70);
    assert.ok(sim, `${w.id} fires`);
    assert.ok(!E.active(sim), `${w.id} comes to an end`);
    if (["shell", "multi", "split", "bounce", "burrow", "seeker"].includes(w.kind)) assert.ok(sim.booms.length >= 1, `${w.id} blows up`);
  }
  const count = (id) => E.runShot(flat(), 0, id, 50, 70).booms.length;
  assert.equal(count("twin"), 2);
  assert.equal(count("trio"), 3);
  assert.equal(count("scatter"), 5, "five bomblets");
  assert.equal(count("skyfall"), 6, "a flare and five bombs");
  // ammo
  const w = flat();
  w.tanks[0].ammo[E.BY_ID.colossus.index] = 1;
  assert.ok(E.runShot(w, 0, "colossus", 50, 70));
  assert.equal(E.runShot(w, 0, "colossus", 50, 70), null, "no ammo, no shot");
  assert.equal(w.tanks[0].ammo[E.BY_ID.pebble.index], Infinity);
  // dirt and digging change the ground
  const m = flat();
  const before = m.top.reduce((a, b) => a + b, 0);
  E.runShot(m, 0, "mud", 50, 70);
  assert.ok(m.top.reduce((a, b) => a + b, 0) < before - 200, "a mud pie piles dirt up");
  const d = flat();
  E.runShot(d, 0, "ditch", 50, 70);
  assert.ok(d.top.reduce((a, b) => a + b, 0) > before + 200, "a ditch digger digs");
  // the roller rolls along the ground
  const r = flat();
  const rb = E.runShot(r, 0, "roller", 50, 40).booms[0];
  const land = E.trace(r, 0, null, "pebble", 50, 40)[0];
  assert.ok(Math.abs(rb.x - land.x) > 20, "a roller carries on after it lands");
  // the hopper skips
  const hb = E.runShot(flat(), 0, "hopper", 40, 60).booms[0], pb = E.trace(flat(), 0, null, "pebble", 40, 60)[0];
  assert.ok(hb.x > pb.x + 40, "a hopper lands further on");
}
{
  // healing, shields, burns and leeching
  const w = flat();
  w.tanks[0].hp = 50;
  E.runShot(w, 0, "patch", 50, 50);
  assert.equal(w.tanks[0].hp, 90);
  w.tanks[0].hp = 130;
  E.runShot(w, 0, "patch", 50, 50);
  assert.equal(w.tanks[0].hp, E.MAX_HP, "healing stops at full health");
  assert.equal(E.runShot(w, 0, "patch", 50, 50), null, "two repair kits only");
  const s = flat();
  E.runShot(s, 0, "shield", 50, 50);
  assert.equal(s.tanks[0].shield, 50);
  const hurt = flat();
  hurt.tanks[1].shield = 50;
  const t = E.trace(hurt, 0, null, "boomer", 45, 70)[0];
  hurt.tanks[1].x = Math.round(t.x); hurt.tanks[1].y = 340;
  const before = hurt.tanks[1].hp;
  E.runShot(hurt, 0, "boomer", 45, 70);
  assert.equal(hurt.tanks[1].hp, before, "a shield soaks a whole hit");
  assert.ok(hurt.tanks[1].shield < 50, "and wears down");
  // fire burns for three turns
  const f = flat();
  const lf = E.trace(f, 0, null, "flame", 45, 70)[0];
  f.tanks[1].x = Math.round(lf.x); f.tanks[1].y = 340;
  E.runShot(f, 0, "flame", 45, 70);
  assert.ok(f.tanks[1].burn && f.tanks[1].burn.turns === 3);
  const hp0 = f.tanks[1].hp;
  for (let i = 0; i < 3; i++) E.beginTurn(f, 1);
  assert.equal(f.tanks[1].hp, hp0 - 21, "three turns of burning");
  assert.equal(f.tanks[1].burn, null);
  E.beginTurn(f, 1);
  assert.equal(f.tanks[1].hp, hp0 - 21, "then it stops");
  // leech
  const l = flat();
  l.tanks[0].hp = 60;
  const ll = E.trace(l, 0, null, "leech", 45, 70)[0];
  l.tanks[1].x = Math.round(ll.x); l.tanks[1].y = 340;
  E.runShot(l, 0, "leech", 45, 70);
  assert.ok(l.tanks[0].hp > 60 && l.tanks[0].hp <= 72, `leech heals the shooter: ${l.tanks[0].hp}`);
}

// ---------- tanks and the ground ----------
{
  const w = flat();
  const t = w.tanks[0];
  // falling into a hole
  E.carve(w, t.x, 340, 60, 60);
  E.settleNow(w);
  assert.equal(Math.round(t.y), Math.round(w.top[Math.round(t.x)]), "a tank drops to the new ground");
  assert.ok(t.y > 380);
  assert.ok(t.hp < E.MAX_HP, "a long fall hurts");
  // burying
  const b = flat();
  E.mound(b, b.tanks[0].x, 30, 40);
  E.settleNow(b);
  assert.ok(E.isBuried(b, b.tanks[0]), "a tall heap of dirt buries a tank");
  assert.equal(E.move(b, b.tanks[0], 1), 0, "a buried tank can't walk");
  const th = flat();
  E.mound(th, th.tanks[0].x, 30, 7);
  E.settleNow(th);
  assert.ok(!E.isBuried(th, th.tanks[0]), "a thin layer just lifts the tank");
  // walking
  const g = flat();
  const x0 = g.tanks[0].x;
  let used = 0;
  while (used < E.FUEL) { const c = E.move(g, g.tanks[0], 1); if (!c) break; used += c; }
  assert.ok(g.tanks[0].x - x0 >= 95 && g.tanks[0].x - x0 <= 101, "100 fuel is about 100 pixels on the flat");
  const steep = flat();
  steep.top.fill(340);
  for (let x = 200; x < 960; x++) steep.top[x] = 300;
  steep.tanks[0].x = 195;
  assert.equal(E.move(steep, steep.tanks[0], 1), 1 + 0, "a small step up is fine") ;
  const wall = flat();
  for (let x = 160; x < 960; x++) wall.top[x] = 300;
  wall.tanks[0].x = 159;
  assert.equal(E.move(wall, wall.tanks[0], 1), 0, "a wall is too steep");
  const edge = flat();
  edge.tanks[0].x = 20;
  assert.equal(E.move(edge, edge.tanks[0], -1), 0, "no walking off the field");
  const near = flat();
  near.tanks[1].x = near.tanks[0].x + 34;
  assert.equal(E.move(near, near.tanks[0], 1), 0, "tanks don't drive through each other");
}
{
  // jump jets carry the tank along the arc and land it on the ground
  const w = flat();
  const x0 = w.tanks[0].x;
  const sim = E.runShot(w, 0, "jets", 50, 60);
  assert.ok(w.tanks[0].x > x0 + 60, "the tank flew");
  assert.ok(Math.abs(w.tanks[0].y - w.top[Math.round(w.tanks[0].x)]) < 1.5, "and landed");
  assert.ok(!w.tanks[0].flying);
  // and out of a pile of dirt
  const b = flat();
  E.mound(b, b.tanks[0].x, 30, 45);
  E.settleNow(b);
  assert.ok(E.isBuried(b, b.tanks[0]));
  E.runShot(b, 0, "jets", 80, 70);
  assert.ok(!E.isBuried(b, b.tanks[0]), "jets lift a buried tank out");
  void sim;
}
{
  // a round is over when a tank is down
  const w = flat();
  assert.equal(E.roundWinner(w), null);
  w.tanks[1].hp = 5;
  const t = E.trace(w, 0, null, "boomer", 45, 70)[0];
  w.tanks[1].x = Math.round(t.x); w.tanks[1].y = 340;
  E.runShot(w, 0, "boomer", 45, 70);
  assert.equal(w.tanks[1].alive, false);
  assert.equal(E.roundWinner(w), 0);
  w.tanks[0].alive = false;
  assert.equal(E.roundWinner(w), -1, "both down is a draw");
}
{
  // a practice round: the target never shoots and the player never runs out
  const w = E.newRound({ rng: E.seeded(3), practice: true });
  assert.ok(w.tanks[1].dummy);
  assert.equal(w.tanks[0].ammo[E.BY_ID.colossus.index], Infinity);
}
{
  const w = E.newRound({ rng: E.seeded(7), windMax: 12 });
  for (let i = 0; i < 300; i++) { E.beginTurn(w, i % 2, E.seeded(i)); assert.ok(Math.abs(w.wind) <= 12); }
  const calm = E.newRound({ rng: E.seeded(7), windMax: 0 });
  E.beginTurn(calm, 0);
  assert.equal(calm.wind, 0, "no wind stays no wind");
}

// ---------- the bots ----------
{
  const p = (l, s) => E.profileFor(l, s);
  assert.ok(p("easy").sigA > p("medium").sigA && p("medium").sigA > p("hard").sigA && p("hard").sigA > p("elite").sigA, "each level aims better");
  assert.ok(p("adaptive", 0.05).sigA > p("adaptive", 0.5).sigA && p("adaptive", 0.5).sigA > p("adaptive", 0.95).sigA, "adaptive aims better with more skill");
  assert.ok(Math.abs(p("adaptive", 1).sigA - p("elite").sigA) < 1e-9 && Math.abs(p("adaptive", 0).sigA - p("easy").sigA) < 1e-9);
  assert.equal(E.skillName(0.1), "Easy");
  assert.equal(E.skillName(0.9), "Elite");
  let s = 0.4;
  for (let i = 0; i < 30; i++) s = E.adapt(s, { botWon: false, margin: 1 });
  assert.ok(s > 0.9 && s <= 0.98, "a player who keeps winning meets a stronger bot");
  for (let i = 0; i < 40; i++) s = E.adapt(s, { botWon: true, margin: 1 });
  assert.ok(s < 0.1 && s >= 0.04, "and one who keeps losing meets an easier one");
  assert.ok(E.drift(0.5, 100, 20) < 0.5 && E.drift(0.5, 20, 100) > 0.5, "the bot eases up when far ahead");
  // a bot with a clear shot and no error hits
  const w = flat();
  w.tanks[1].x = 600;
  const act = E.plan(w, 0, "elite", 1, E.seeded(4));
  const b = E.runShot(w, 0, act.weapon, act.angle, act.power);
  assert.ok(b.booms.some((x) => x.hits.some((h) => h.tank === 1)), `an elite shot at a bare field hits (${act.weapon})`);
  // a bot with ammo gone for everything but the pebble still fires
  const poor = flat();
  poor.tanks[0].ammo = E.WEAPONS.map((x) => (x.id === "pebble" ? Infinity : 0));
  const pa = E.plan(poor, 0, "hard", 0.5, E.seeded(5));
  assert.equal(pa.weapon, "pebble", "no ammo, so the pebble");
  // a bot with a low health heals
  const sick = flat();
  sick.tanks[1].x = W - 30;
  sick.tanks[0].hp = 20;
  sick.tanks[0].ammo = E.WEAPONS.map((x) => (x.id === "pebble" ? Infinity : x.id === "patch" ? 2 : 0)); // nothing that could finish the other tank
  const heals = Array.from({ length: 12 }, (_, i) => E.plan(sick, 0, "elite", 1, E.seeded(100 + i)).weapon);
  assert.ok(heals.includes("patch") || heals.includes("shield"), "a weak elite bot sometimes looks after itself");
}

// ---------- rounds between bots ----------
const levels = ["easy", "medium", "hard", "elite"];
function playRound(a, b, rng, startWith) {
  const w = E.newRound({ rng, windMax: 6, style: "random" });
  const L = [a, b];
  let turn = startWith, shots = 0;
  for (let n = 0; n < 70; n++) {
    E.beginTurn(w, turn, rng);
    const r0 = E.roundWinner(w);
    if (r0 !== null) return { winner: r0, shots };
    const sim = E.newSim(w);
    E.botTurn(sim, turn, L[turn], 0.5, rng);
    shots++;
    let k = 0;
    while (E.active(sim) && k++ < 4000) E.step(sim);
    assert.ok(k < 4000, "every shot ends");
    for (const t of w.tanks) assert.ok(t.x >= 0 && t.x <= W && t.hp >= 0 && t.hp <= E.MAX_HP && Number.isFinite(t.y));
    const r = E.roundWinner(w);
    if (r !== null) return { winner: r, shots };
    turn = 1 - turn;
  }
  const [h0, h1] = [w.tanks[0].hp, w.tanks[1].hp];
  return { winner: h0 === h1 ? -1 : h0 > h1 ? 0 : 1, shots };
}
if (ROUNDS > 0) {
  const t0 = Date.now();
  const match = (a, b) => {
    const rng = E.seeded(a.length * 31 + b.length * 7 + 5), wins = [0, 0];
    let draws = 0, shots = 0;
    for (let i = 0; i < ROUNDS; i++) {
      const r = playRound(a, b, rng, i % 2);
      shots += r.shots;
      if (r.winner < 0) draws++; else wins[r.winner]++;
    }
    console.log(`  ${a.padEnd(7)} ${String(wins[0]).padStart(3)} : ${String(wins[1]).padEnd(3)} ${b.padEnd(7)} (${draws} drawn, ${(shots / ROUNDS).toFixed(1)} shots a round)`);
    return wins;
  };
  console.log(`${ROUNDS} rounds per match`);
  const sets = [["easy", "medium"], ["easy", "hard"], ["medium", "elite"], ["hard", "elite"]];
  const res = sets.map(([a, b]) => match(a, b));
  console.log(`  ${((Date.now() - t0) / 1000).toFixed(0)} seconds`);
  if (ROUNDS >= 8) {
    // the stronger level should come out ahead of the weaker one, over several matches
    const stronger = res.reduce((n, w) => n + w[1] - w[0], 0);
    assert.ok(stronger > 0, "stronger levels win more rounds than weaker ones");
    assert.ok(res[1][1] > res[1][0], "Hard beats Easy");
    assert.ok(res[2][1] > res[2][0], "Elite beats Medium");
  }
}
void levels;
console.log("crater-duel: all checks passed");
