import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/world.js';
const box = (x, z, w, d, h, ry = 0) => ({ x, z, hw: w / 2, hd: d / 2, c: Math.cos(ry), s: Math.sin(ry), y0: 0, y1: h, R: Math.hypot(w, d) / 2 });
const mk = (cols) => new World({ cols, hx: 20, hz: 20, belts: [], ice: [] });

test('rays stop at boxes, cylinders and the floor with the right normals', () => {
  const w = mk([box(0, 5, 2, 2, 2), { x: 5, z: 0, r: 1, y0: 0, y1: 2, R: 1 }]);
  assert.ok(Math.abs(w.ray({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 1 }, 50) - 4) < 1e-6); assert.deepEqual(w.n.map(Math.round), [0, 0, -1]);
  assert.ok(Math.abs(w.ray({ x: 0, y: 1, z: 0 }, { x: 1, y: 0, z: 0 }, 50) - 4) < 1e-6); assert.equal(Math.round(w.n[0]), -1);
  assert.ok(Math.abs(w.ray({ x: 0, y: 2, z: 0 }, { x: 0, y: -1, z: 0 }, 50) - 2) < 1e-6);
  assert.equal(w.ray({ x: 0, y: 3, z: 0 }, { x: 0, y: 0, z: 1 }, 50), 50);
});
test('rotated boxes push bodies out along their own axes', () => {
  const w = mk([box(0, 0, 4, 1, 2, Math.PI / 2)]), p = { x: 0.3, y: 0, z: 1.5 };
  w.resolve(p, 0.4); assert.ok(Math.abs(p.x - 0.9) < 1e-6 && Math.abs(p.z - 1.5) < 1e-6, JSON.stringify(p));
});
test('flow field leads around a wall and floors are standable', () => {
  const w = mk([box(0, 0, 20, 1, 2)]); w.flow(0, 8);
  const p = { x: 0.2, y: 0, z: -8 }, o = {}; let n = 0;
  while (Math.hypot(p.x, p.z - 8) > 1.5 && n++ < 400) { w.steer(p.x, p.z, o); p.x += o.x * 0.2; p.z += o.z * 0.2; w.resolve(p, 0.4); }
  assert.ok(n < 400, 'reached the player'); assert.equal(w.floor(0, 0, 2.1), 2); assert.equal(w.floor(0, 0, 0.5), 0); assert.equal(w.clear(0, -5, 0, 5), false);
});
