import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

// The save, on two devices with one account.
const disk = {},
  window = Object.assign(new EventTarget(), { localStorage: undefined });
class Storage {
  getItem(key) {
    return disk[key] ?? null;
  }
  setItem(key, value) {
    disk[key] = String(value);
  }
}
const stub = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true });
stub('Storage', Storage);
stub('localStorage', new Storage());
stub('window', window);
window.parent = window;
stub('location', { pathname: '/ronin-rush/index.html', origin: 'http://localhost' });
stub('addEventListener', () => {});
new Function(readFileSync(new URL('../public/shared/gshell.js', import.meta.url), 'utf8'))();
stub('GS', window.GS);
const { Store } = await import('../public/ronin-rush/store.mjs');
const { sanitizeSave } = await import('../backend/src/lib/game-save.js');
const KEY = 'ronin-rush-v1',
  ACCOUNT = 'oolo.sync.ronin-rush.v1';
const played = (mode, meters, coins, wins = 0, rush = false) => ({
  mode,
  meters,
  coins,
  wins,
  gems: 2,
  bestChain: 3,
  rush,
});
const totals = ({ save }) => [save.coins, save.gems, save.wins];

const phone = new Store();
phone.bank(played(1, 400, 25));
phone.bank(played(2, 90, 10, 3, true));
assert.deepEqual(totals(phone), [35, 4, 3]);
phone.save.look = 3;
phone.save.mode = 1;
phone.keep(true);
const phoneDisk = disk[KEY];
assert.deepEqual(sanitizeSave(JSON.parse(disk[ACCOUNT])), JSON.parse(disk[ACCOUNT]), 'the server keeps all of it');

delete disk[KEY];
const pc = new Store();
assert.deepEqual(totals(pc), [35, 4, 3]);
assert.deepEqual([pc.save.look, pc.save.mode], [3, 1]);
assert.deepEqual([pc.save.bests[1], pc.save.bests[2], pc.save.rushBests[2]], [400, 0, 90]);
pc.bank(played(1, 380, 5));
assert.deepEqual(totals(pc), [40, 6, 3]);
assert.equal(pc.save.bests[1], 400);
pc.keep();
assert.deepEqual(totals(new Store()), [40, 6, 3], 'nothing is counted twice');

// Back on the phone, which was offline meanwhile and earned something too.
disk[KEY] = phoneDisk;
const back = new Store();
back.bank(played(1, 500, 100));
assert.deepEqual(totals(back), [140, 8, 3]);
assert.equal(back.save.bests[1], 500);

// A save from before there were accounts keeps its coins, and a broken one starts over.
delete disk[ACCOUNT];
disk[KEY] = '{"bests":[0,0,77,0,0],"coins":31,"gems":2,"wins":0,"chain":1,"attempts":4,"look":1}';
const old = new Store();
old.keep();
assert.deepEqual([...totals(new Store()), new Store().save.look, new Store().save.bests[2]], [31, 2, 0, 1, 77]);
delete disk[ACCOUNT];
disk[KEY] = '{oops';
assert.deepEqual(totals(new Store()), [0, 0, 0]);
console.log('PASS  Ronin Rush');
