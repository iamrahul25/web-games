// A bottle on a ledge somewhere below the board, where only a curious player looks.
import * as THREE from 'three';
import { Geo, facet, ring, rng, veil } from './facet.js';
import { C, mul } from './palette.js';
import { D, RIGHT, UP } from './stage.js';
import { H } from './stone.js';

const GLASS = [0.36, 0.86, 0.72];
// Finding a good ledge takes a while, so the places are worked out ahead: src/levels/bottles.json.
// The number in front is made from the board; if the board has changed, look again.
export const stamp = (b) => { let h = b.seed; for (const c of JSON.stringify(b.src)) h = (h * 31 + c.charCodeAt(0)) | 0; return h; };
export function hideBottle(board, seed, known) {
  const place = known || search(board, seed);
  return place && bottleAt(board, new THREE.Vector3(...place), place[3], seed);
}
function search(board, seed) {
  const { L, stone, scene, B } = board, R = rng(seed * 31 + 7), ray = new THREE.Raycaster(), solid = [stone.group, scene.group];
  board.group.updateMatrixWorld(true);
  const clear = (p) => { ray.set(p, D); ray.near = 0.02; ray.far = 40; return !ray.intersectObjects(solid, true).some((h) => h.object.castShadow); };
  const spots = [], sea = board.waterY(0) ?? -99; // not under water, or at least not at low water
  for (const c of L.cells) {
    if (c.g >= 0) continue;
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      if (B.busy.has(`${c.x + dx},${c.y + dy}`)) continue;
      for (let k = 0; k < 4; k++) {
        const y = c.z * H - 0.75 - k * 0.42 - R() * 0.25, side = (R() - 0.5) * 0.5;
        const p = new THREE.Vector3(c.x + (dx ? 0.64 : side), y, c.y + (dy ? 0.64 : side));
        ray.set(p, new THREE.Vector3(-dx, 0, -dy)); ray.near = 0; ray.far = 0.35;
        if (!ray.intersectObject(stone.group, true).length) continue;
        if (![[0, 0.05, 0], [0, 0.4, 0], [0.1, 0.2, -0.1], [-0.1, 0.2, 0.1]].every((o) => clear(p.clone().add(new THREE.Vector3(...o))))) continue;
        const v = p.clone().sub(board.stage.look), f = board.stage.fit;
        const low = Math.max(0, -v.dot(UP) - f.h / 2 * 1.02), wide = Math.max(0, Math.abs(v.dot(RIGHT)) - f.w / 2 * 1.08); // stay well inside the picture on any screen
        spots.push([p, dx, (y < sea + 0.12 ? 9 : 0) + (k === 3 ? 1 : 0) + low + wide]);
      }
    }
  }
  if (!spots.length) return null;
  const best = Math.min(...spots.map((s) => s[2])), good = spots.filter((s) => s[2] <= best + 0.02), [p, dx] = good[Math.floor(R() * good.length)];
  return [...p.toArray().map((v) => +v.toFixed(3)), dx];
}
function bottleAt(board, p, dx, seed) {
  const { W } = board, R = rng(seed + 5);
  const root = new THREE.Group(); root.position.copy(p);
  const g = new Geo(), t = { top: W.stone, x: W.stone2, z: W.stone2 };
  if (dx) g.box(-0.2, -0.12, -0.26, 0.16, 0, 0.24, t); else g.box(-0.26, -0.12, -0.2, 0.24, 0, 0.16, t);
  root.add(g.mesh());
  const b = new Geo();
  b.skin([ring(6, 0.075, 0.075, 0), ring(6, 0.085, 0.085, 0.04), ring(6, 0.08, 0.08, 0.19), ring(6, 0.03, 0.03, 0.25), ring(6, 0.03, 0.03, 0.32)], GLASS, { cols: [mul(GLASS, 0.7), GLASS, GLASS, mul(GLASS, 1.15), GLASS] });
  b.box(-0.022, 0.32, -0.022, 0.022, 0.37, 0.022, C.cream);
  const bottle = b.mesh(facet({ glow: 0.5, side: THREE.DoubleSide })); bottle.rotation.set(0.1, 0.6, -0.14); root.add(bottle);
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.16, 4), veil(C.white, 0, { add: true })); star.position.set(0, 0.22, 0).addScaledVector(D, 0.3); star.renderOrder = 9; root.add(star);
  let time = R() * 5;
  return {
    root, place: [...p.toArray(), dx], at: p.clone().add(new THREE.Vector3(0, 0.18, 0)),
    // a short glint every few seconds
    update(dt) { time += dt; const k = Math.max(0, 1 - Math.abs((time % 4.5) - 0.4) / 0.4); star.material.opacity = k * 0.95; star.scale.set(0.35 + k * 0.5, 0.6 + k * 1.3, 1); star.quaternion.copy(board.stage.cam.quaternion); },
    take() { bottle.visible = false; star.visible = false; },
  };
}
