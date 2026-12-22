import { describe, expect, it } from './kit';
import { CT, make, mid, put, quiet, run, T } from './util';
import { BOMB_TIME, FREEZE } from '../src/sim/game';
const live = (o = {}) => { const g = quiet(make({ humanTeam: T, ...o })); run(g, FREEZE + 0.2); expect(g.phase).toBe('live'); return g; };
const plant = (g: ReturnType<typeof live>) => { const h = g.human!; g.bomb.state = 'carried'; g.bomb.carrier = h.id; put(h, ...mid(g.map.sites.B)); const f = g.world.ground(h.p.x, h.p.z, 0.3, 3); h.p.y = f; h.cmd.use = true; const ev = run(g, 4, (x) => x.bomb.state === 'planted'); h.cmd.use = false; return ev; };
describe('economy', () => {
  it('charges for weapons and refuses what you cannot afford', () => { const g = make({ humanTeam: CT }), h = g.human!; h.money = 3000; expect(g.buy(h, 'vk7')).toBe(true); expect(h.money).toBe(300); expect(h.primary?.id).toBe('vk7'); expect(g.buy(h, 'armor')).toBe(false); expect(g.buy(h, 'flash')).toBe(true); expect(h.money).toBe(100); });
  it('limits grenades', () => { const g = make(), h = g.human!; h.money = 9000; expect([g.buy(h, 'flash'), g.buy(h, 'flash'), g.buy(h, 'flash')]).toEqual([true, true, false]); });
  it('only allows buying in the spawn zone', () => { const g = live(); put(g.human!, ...mid(g.map.sites.A)); g.human!.money = 9000; expect(g.buy(g.human!, 'vk7')).toBe(false); });
  it('sells defuse kits to defenders only', () => { const a = make({ humanTeam: T }), d = make({ humanTeam: CT }); a.human!.money = d.human!.money = 5000; expect(a.buy(a.human!, 'kit')).toBe(false); expect(d.buy(d.human!, 'kit')).toBe(true); });
});
describe('bomb', () => {
  it('can be planted on a site, then explodes and wins the round', () => { const g = live(), ev = plant(g); expect(ev.some((e) => e.e === 'sound' && e.s === 'planted')).toBe(true); expect(g.bomb.site).toBe('B'); const b = run(g, BOMB_TIME + 1, (x) => x.phase !== 'live'); expect(b.some((e) => e.e === 'boom' && e.big)).toBe(true); expect(g.score[T]).toBe(1); });
  it('cannot be planted away from a site', () => { const g = live(), h = g.human!; g.bomb.state = 'carried'; g.bomb.carrier = h.id; h.cmd.use = true; run(g, 4); expect(g.bomb.state).toBe('carried'); });
  it('stops planting when the key is released', () => { const g = live(), h = g.human!; g.bomb.carrier = h.id; put(h, ...mid(g.map.sites.B)); h.cmd.use = true; run(g, 1.5); h.cmd.use = false; run(g, 0.1); expect(h.useT).toBe(0); expect(g.bomb.state).toBe('carried'); });
  it('can be defused, faster with a kit', () => { for (const [kit, secs] of [[true, 5.3], [false, 9.3]] as const) { const g = live(); plant(g); const d = g.actors.find((a) => a.team === CT)!; d.kit = kit; put(d, g.bomb.p.x + 0.6, g.bomb.p.z, g.bomb.p.y); d.cmd.use = true; run(g, secs - 0.8); expect(g.bomb.state).toBe('planted'); run(g, 1); expect(g.bomb.state).toBe('defused'); expect(g.score[CT]).toBe(1); } });
  it('drops when the carrier dies', () => { const g = live(), h = g.human!; g.bomb.state = 'carried'; g.bomb.carrier = h.id; g.hurt(h, null, 500, 'fall', false, false, false); expect(g.bomb.state).toBe('dropped'); });
});
describe('rounds', () => {
  it('gives defenders the round when time runs out', () => { const g = live(); run(g, 110, (x) => x.phase !== 'live'); expect(g.score).toEqual([0, 1]); expect(g.history[0].why).toBe('Time ran out'); });
  it('ends when a team is eliminated and pays winners more', () => { const g = live(); for (const a of g.actors) a.money = 0; for (const a of g.actors) if (a.team === CT) g.hurt(a, g.human, 500, 'vk7', true, false, false); run(g, 0.1); expect(g.score[T]).toBe(1); expect(g.human!.money).toBeGreaterThan(g.actors.find((a) => a.team === CT)!.money); });
  it('swaps sides at half time and finishes at the round limit', () => { const g = live({ roundsToWin: 3 }); const start = g.human!.team; let half = false; for (let i = 0; i < 6 && g.phase !== 'over'; i++) { for (const a of g.actors) if (a.squad === CT) g.hurt(a, null, 500, 'fall', false, false, false); const ev = run(g, 13, (x) => x.phase === "over"); half = half || ev.some((e) => e.e === "round" && e.kind === "half"); } expect(half).toBe(true); expect(g.human!.team).not.toBe(start); expect(g.phase).toBe('over'); expect(g.winner).toBe(g.human!.team); });
  it('keeps weapons for survivors only', () => { const g = live(), h = g.human!, d = g.actors.find((a) => a.team === T && a !== h)!; h.primary = g.gun('vk7', h); d.primary = g.gun('vk7', d); g.hurt(d, null, 500, 'fall', false, false, false); run(g, 118, (x) => x.round === 2); expect(h.primary?.id).toBe('vk7'); expect(d.primary).toBeNull(); });
});
describe('damage', () => {
  const duel = () => { const g = live(), h = g.human!, e = g.actors.find((a) => a.team === CT)!; for (const a of g.actors) if (a !== h && a !== e) put(a, a.team ? 44 : 40, a.team ? 5 : 60); put(h, 79, 40); put(e, 79, 30); h.primary = g.gun('vk7', h); h.slot = 0; h.drawT = 0; h.cmd.yaw = 0; return { g, h, e }; };
  it('kills an unarmoured target with one VK-7 headshot', () => { const { g, h, e } = duel(); expect(g.world.overlaps(79, 0.02, 40, 0.35, 1.8)).toBe(false); expect(g.world.clear(79, 1.6, 40, 79, 1.6, 30)).toBe(true); const eye = g.eye(h); h.cmd.pitch = Math.atan2(e.p.y + 1.64 - eye.y, 10); h.cmd.ads = true; run(g, 0.4); h.cmd.fire = true; const ev = run(g, 0.05); expect(ev.some((x) => x.e === 'kill' && x.head)).toBe(true); });
  it('does not shoot through solid walls', () => { const { g, h, e } = duel(); put(e, 40, 40); h.cmd.yaw = Math.PI / 2; h.cmd.fire = true; run(g, 2); expect(e.hp).toBe(100); });
  it('blocks sight through smoke', () => { const { g, h, e } = duel(); g.zones.push({ type: 'smoke', p: { x: 79, y: 1, z: 35 }, r: 3, t: 1, life: 15, owner: h.id }); expect(g.smoked(g.eye(h), e.p)).toBe(true); });
});
