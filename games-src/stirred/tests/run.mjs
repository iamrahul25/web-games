import assert from 'node:assert/strict';
import { deltaE, difference, scoreFor, mixLinear, mixHex, advise, slotOf, SLOTS } from '../src/pigments.js';
import { levels, volumes } from '../src/levels.js';
import { HeightField } from '../src/height.js';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('ok  ' + name); };

test('CIEDE2000 matches published reference pairs', () => {
  const pairs = [[[50,2.6772,-79.7751],[50,0,-82.7485],2.0425],[[50,-1.3802,-84.2814],[50,0,-82.7485],1],[[50,2.5,0],[73,25,-18],27.1492],[[60.2574,-34.0099,36.2677],[60.4626,-34.1751,39.4387],1.2644],[[2.0776,.0795,-1.135],[.9033,-.0636,-.5514],.9082]];
  for (const [a, b, e] of pairs) assert.ok(Math.abs(deltaE(a, b) - e) < 1e-3, `${deltaE(a, b)} vs ${e}`);
});
test('paint mixes like paint', () => {
  const [r, g, b] = mixLinear(volumes({ Y: 15, B: 5 })); assert.ok(g > r && g > b, 'blue + yellow is green');
  const v = mixLinear(volumes({ R: 12, B: 8 })); assert.ok(v[1] < v[0] && v[1] < v[2], 'red + blue is purple');
  assert.equal(mixHex(volumes({ R: 1, W: 4 })), mixHex(volumes({ R: 10, W: 40 })), 'only the ratio matters');
});
test('exactly 50 levels, all fair', () => {
  assert.equal(levels.length, 50); assert.equal(new Set(levels.map((l) => l.name)).size, 50);
  for (const l of levels) {
    const total = l.target.reduce((a, b) => a + b, 0);
    assert.ok(total <= l.cap, `${l.name} fits the tin`);
    for (let p = 0; p < SLOTS; p++) {
      assert.ok(l.target[p] >= l.base[p], `${l.name} base is part of the recipe`);
      if (l.target[p] > l.base[p]) assert.ok(l.tubes.includes(p), `${l.name} has every tube it needs`);
    }
    if (l.pours) assert.ok(l.pours >= l.target.filter((v, p) => v > l.base[p]).length, `${l.name} has enough pours`);
    assert.equal(scoreFor(difference(l.target, l.target)), 100);
  }
  for (let i = 0; i < 50; i++) for (let j = 0; j < i; j++) assert.ok(difference(levels[i].target, levels[j].target) > 3, `${levels[i].name} differs from ${levels[j].name}`);
});
test('following the hints beats every level', () => {
  for (const l of levels) {
    const v = l.base.slice(); l.tubes.forEach((p) => { if (l.target[p] > l.base[p]) v[p] += 5; });
    let best = 0, tries = 0;
    for (; tries < 12 && best < 92; tries++) {
      best = Math.max(best, scoreFor(difference(v, l.target)));
      const a = advise(v, l.target, l.tubes, l.base); if (!a.gain) break; v[a.slot] += a.dir * a.amount;
    }
    assert.ok(best >= 85, `${l.name} reached ${best} in ${tries} tries`);
  }
});
test('poured paint keeps its volume, spreads round and levels out', () => {
  const f = new HeightField();
  for (let i = 0; i < 60; i++) { f.add(0, 0, .06, .2); f.step(1 / 60); }
  assert.ok(Math.abs(f.volume() - 12) < .05, 'volume ' + f.volume());
  const reach = (dx, dz) => { let r = 0; while (r < 1 && f.at(dx * r, dz * r) > .004) r += .005; return r; };
  const a = reach(1, 0), b = reach(.7071, .7071); assert.ok(Math.abs(a - b) < .05, `axis ${a} diagonal ${b}`);
  console.log(`    12 ml spreads to radius ${a.toFixed(2)}, peak ${f.at(0, 0).toFixed(3)}`);
  for (let i = 0; i < 600; i++) f.step(1 / 60, 42);
  assert.ok(Math.abs(f.at(0, 0) - f.at(.85, 0)) < .01, 'levels when stirred'); assert.ok(Math.abs(f.volume() - 12) < .1);
  const t = performance.now(); for (let i = 0; i < 200; i++) f.step(1 / 60); console.log(`    ${((performance.now() - t) / 200).toFixed(2)} ms per step`);
});
console.log(`${n} passed; slots ${Object.keys(slotOf).join('')}`);
