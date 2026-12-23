import assert from 'node:assert/strict';
import { MODES, Run, STEP, readSave, bank } from '../public/ronin-rush/run.mjs';

const advance = (game, seconds) => {
  for (let step = 0; step < Math.round(seconds / STEP); step++) game.step();
};

// Drive the public controls at the same timing on every course, including at top speed.
// Shields may charge but never have to save the player.
let previousSpeed = 0,
  previousTime = Infinity;
for (const [mode, name] of MODES.entries()) {
  let seed = 91245,
    saves = 0;
  const run = new Run(
    mode,
    (event) => {
      if (event === 'save') saves++;
    },
    () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  );
  assert.ok(run.speed > previousSpeed);
  previousSpeed = run.speed;
  const seen = new Set();
  const played = new WeakSet(),
    takeoff = new WeakSet();
  while (run.cleared < 500 && run.time < 1600 && !run.over) {
    const o = run.objects.find((item) => !played.has(item));
    if (!o) {
      run.step();
      continue;
    }
    const eta = (o.x - run.x) / run.speed;
    if (o.action === 'double' && eta < 0.54 && !takeoff.has(o)) {
      run.action('jump');
      takeoff.add(o);
    }
    if (eta < { jump: 0.38, slide: 0.35, dash: 0.26, double: 0.085 }[o.action]) {
      run.action(o.action === 'double' ? 'jump' : o.action);
      seen.add(o.kind);
      played.add(o);
    }
    run.step();
  }
  assert.equal(run.over, '');
  assert.equal(saves, 0);
  assert.equal(seen.size, 10);
  assert.equal(run.cleared, 500);
  assert.ok(run.bestChain > 260);
  assert.ok(run.wins >= 30);
  assert.ok(run.time < previousTime);
  previousTime = run.time;
  console.log(name, run.cleared, 'obstacles in', Math.round(run.time), 'seconds');

  const idle = new Run(mode);
  advance(idle, 9);
  assert.equal(idle.over, mode === 0 ? 'wheel' : 'spikes');

  const high = new Run(mode);
  const first = high.objects[0].x;
  for (const time of [-0.6, -0.28, 0.11, 0.75]) {
    while ((high.x - first) / high.speed < time && !high.over) high.step();
    high.action('jump');
  }
  advance(high, 0.91);
  assert.equal(high.gems, 3);
  assert.equal(high.over, '');

  const duel = new Run(
    mode,
    () => {},
    () => 0.5,
    { rush: true },
  );
  duel.action('focus');
  assert.equal(duel.timeScale, 0.5);
  const zones = new Set();
  while (!duel.over && duel.wins < 12 && duel.time < 180) {
    const shot = duel.objects.find((o) => !played.has(o));
    if (shot && (shot.x - duel.x) / duel.speed < 0.29) {
      duel.action(shot.action);
      played.add(shot);
    }
    duel.step();
    zones.add(duel.zone);
  }
  assert.equal(zones.size, 3);
  assert.equal(duel.wins, 12);
  assert.equal(duel.parries, 28);
  assert.equal(duel.timeScale, 1);
  assert.equal(duel.focus, 100);
  const saved = readSave(null);
  bank(saved, duel);
  assert.equal(saved.bests[mode], 0);
  assert.equal(saved.rushBests[mode], duel.meters);
  saved.look = 3;
  assert.equal(readSave(JSON.stringify(saved)).look, 3);
}

const jump = new Run(2);
jump.action('jump');
advance(jump, 0.38);
assert.ok(jump.y > 140 && jump.y < 150);
jump.action('jump');
advance(jump, 0.12);
const fallingSpeed = jump.vy;
jump.action('jump');
assert.equal(jump.vy, fallingSpeed, 'no triple jump');
jump.action('slide');
advance(jump, 0.2);
assert.ok(jump.grounded && jump.slide > 0, 'dive into slide');
jump.action('dash');
advance(jump, 0.4);
jump.action('dash');
assert.equal(jump.dash, 0, 'cooldown blocks second dash');

const gap = new Run(2);
gap.objects = [{ x: 110, width: 240, gap: true, kind: 'gap' }];
advance(gap, 0.075);
gap.action('jump');
assert.equal(gap.jumps, 1, 'late jump after stepping off a roof');
advance(gap, 0.85);
assert.ok(gap.grounded && !gap.over);
const rescue = new Run(0);
rescue.objects = [{ x: 100, width: 200, gap: true, kind: 'gap' }];
advance(rescue, 1);
assert.ok(!rescue.over && !rescue.shield && rescue.grounded);
assert.deepEqual(readSave('broken'), readSave(null));
assert.equal(readSave('{"look":4}').look, 0);
assert.deepEqual(readSave('{"bests":[45,-1,8,null],"mode":4,"sound":false}'), {
  ...readSave(null),
  mode: 4,
  bests: [45, 0, 8, 0, 0],
  sound: false,
});
console.log('PASS  Ronin Rush');
