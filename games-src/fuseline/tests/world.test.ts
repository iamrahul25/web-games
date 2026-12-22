import { describe, expect, it } from './kit';
import { loadMap } from '../src/sim/game';
import { make } from './util';
import { Rng, v3 } from '../src/sim/math';
const { map, world, nav } = loadMap('depot');
describe('collision', () => {
  it('keeps players out of walls and inside the map when they run about at random', () => {
    const r = new Rng(3); for (let n = 0; n < 40; n++) { const b = { p: { ...nav.pos(r.pick(nav.cells)) }, h: 1.8, r: 0.35, ground: true }; let a = r.range(0, 6.28), vy = 0; for (let i = 0; i < 400; i++) { if (r.chance(0.03)) a = r.range(0, 6.28); vy = b.ground ? 0 : vy - 0.3; world.move(b, Math.sin(a) * 0.09, vy / 60, Math.cos(a) * 0.09); } expect(world.overlaps(b.p.x, b.p.y + 0.02, b.p.z, 0.3, 1.7)).toBe(false); expect(b.p.x).toBeGreaterThan(0); expect(b.p.x).toBeLessThan(map.w); expect(b.p.z).toBeGreaterThan(0); expect(b.p.z).toBeLessThan(map.d); expect(b.p.y).toBeGreaterThan(-0.1); }
  });
  it('stops rays at walls', () => { const s = map.tSpawns[0].p; const h = world.raycast(s.x, s.y + 1.5, s.z, 1, 0, 0, 200)!; expect(h).toBeTruthy(); expect(h.t).toBeLessThan(90); expect(world.clear(s.x, 1.5, s.z, s.x + h.t + 2, 1.5, s.z)).toBe(false); });
});
describe('navigation', () => {
  it('has a path from every spawn to both bomb sites', () => { for (const s of [...map.tSpawns, ...map.ctSpawns]) for (const k of ['A', 'B'] as const) { const q = map.sites[k], p = nav.path(s.p, v3((q.x0 + q.x1) / 2, 0, (q.z0 + q.z1) / 2)); expect(p && p.length).toBeTruthy(); } });
  it('starts nobody inside a barrier or crate, or on top of a team-mate', () => { for (const l of [map.tSpawns, map.ctSpawns]) l.forEach((s, i) => { expect(world.overlaps(s.p.x, s.p.y + 0.01, s.p.z, 0.36, 1.78)).toBe(false); l.forEach((q, j) => { if (j !== i) expect(Math.hypot(q.p.x - s.p.x, q.p.z - s.p.z)).toBeGreaterThan(1); }); }); });
  it('bots never stay stuck: not at the start, and not even if one ends up inside a barrier', () => {
    const g = make({ human: false, seed: 1000 }), b = map.boxes.find((x) => x.solid && x.mat === 'concrete' && x.y1 === 1.05)!, a = g.actors.find((x) => x.team === 1)!; let max = 0; const at = g.actors.map((x) => ({ x: x.p.x, z: x.p.z, t: 0 }));
    while (g.phase === 'freeze') g.tick(1 / 60); a.p.x = (b.x0 + b.x1) / 2; a.p.z = (b.z0 + b.z1) / 2; a.p.y = 0; expect(world.overlaps(a.p.x, 0.01, a.p.z, 0.3, 1.7)).toBe(true);
    for (let i = 0; i < 60 * 240; i++) { g.tick(1 / 60); g.events.length = 0; g.actors.forEach((x, j) => { const s = at[j]; if (!x.alive || g.phase !== 'live' || Math.hypot(x.p.x - s.x, x.p.z - s.z) > 0.6) { s.x = x.p.x; s.z = x.p.z; s.t = 0; } else if (x.useT <= 0 && Math.hypot(x.cmd.f, x.cmd.r) > 0.1 && !x.bot!.visible) max = Math.max(max, (s.t += 1 / 60)); }); }
    expect(max).toBeLessThan(6);
  });
  it('has at least one plantable spot per site', () => { for (const k of ['A', 'B'] as const) { const q = map.sites[k]; expect(nav.cells.filter((c) => { const p = nav.pos(c); return p.x > q.x0 && p.x < q.x1 && p.z > q.z0 && p.z < q.z1; }).length).toBeGreaterThan(20); } });
});
