import test from 'node:test';
import assert from 'node:assert/strict';
import { blob, ell, cap, cut } from '../src/sdf.js';

function volume(g) {
  const p = g.attributes.position.array, i = g.index.array; let v = 0;
  for (let t = 0; t < i.length; t += 3) {
    const [a, b, c] = [i[t] * 3, i[t + 1] * 3, i[t + 2] * 3];
    v += (p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c])) / 6;
  }
  return v;
}
test('blobs face outward and match the expected volume', () => {
  const v = volume(blob([ell(0, 0, 0, 0.3)]));
  assert.ok(Math.abs(v - 4 / 3 * Math.PI * 0.027) < 0.004, `volume ${v}`);
});
test('cuts remove material and capsules mesh cleanly', () => {
  const a = volume(blob([cap(0, 0, 0, 0, 0.5, 0, 0.1)])), b = volume(blob([cap(0, 0, 0, 0, 0.5, 0, 0.1), cut(ell(0, 0.25, 0.1, 0.1))]));
  assert.ok(a > 0 && b > 0 && b < a);
});
