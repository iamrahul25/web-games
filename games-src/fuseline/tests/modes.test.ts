import { describe, expect, it } from './kit';
import { CT, make, quiet, run, T } from './util';
import { READY, RESPAWN } from '../src/sim/game';
import type { Ev } from '../src/sim/game';
const kills = (e: Ev[]) => e.filter((x) => x.e === 'kill').length;
describe('modes', () => {
  it('Team Deathmatch reaches its score limit and names a winner', () => { const g = make({ mode: 'tdm', human: false, seed: 4 }); run(g, 370, (x) => x.phase === 'over'); expect(g.phase).toBe('over'); expect(Math.max(...g.score)).toBeGreaterThan(15); });
  it('Gun Game moves players through the weapons', () => { const g = make({ mode: 'gungame', human: false, level: 'hard', seed: 4 }); run(g, 370, (x) => x.phase === 'over'); expect(g.phase).toBe('over'); expect(Math.max(...g.actors.map((a) => a.stage))).toBeGreaterThan(4); });
  it('Survival brings bigger waves and ends when the squad falls', () => {
    const g = make({ mode: 'survival', human: false, allies: 3, level: 'hard', seed: 4 }), sizes: number[] = [];
    for (let i = 0, w = 0; i < 90 * 60 && sizes.length < 3; i++) { g.tick(1 / 60); if (g.wave !== w) { w = g.wave; sizes.push(g.waveLeft); } for (const a of g.actors) if (a.alive && a.team === T) g.hurt(a, null, 999, 'fall', false, false, false); else if (a.alive) a.spawnT = g.time; }
    expect(sizes).toEqual([6, 8, 10]); const e = run(g, 600, (x) => x.phase === 'over'); expect(kills(e)).toBeGreaterThan(2); expect(g.phase).toBe('over');
  });
  it('starts with a countdown where nobody can move or fire, except on the range', () => {
    for (const mode of ['tdm', 'gungame', 'survival'] as const) {
      const g = make({ mode, level: 'hard', seed: 4 }), at = g.actors.map((a) => [a.p.x, a.p.z]), e = run(g, READY - 0.1); expect(g.phase).toBe('freeze'); expect(e.some((x) => x.e === 'shot')).toBe(false); expect(g.actors.map((a) => [a.p.x, a.p.z])).toEqual(at);
      const l = run(g, 0.3); expect(g.phase).toBe('live'); expect(l.filter((x) => x.e === 'round' && x.kind === 'live').length).toBe(1);
    }
    expect(make({ mode: 'range' }).phase).toBe('live');
  });
  it('brings players back a few seconds after they die', () => { const g = quiet(make({ mode: 'tdm', seed: 4 })); run(g, READY + 2); const h = g.human!; g.hurt(h, null, 999, 'fall', false, false, false); run(g, RESPAWN - 0.2); expect(h.alive).toBe(false); run(g, 0.5); expect(h.alive).toBe(true); });
  it('Aim Range has moving targets that come back', () => { const g = make({ mode: 'range' }), d = g.actors.filter((a) => a.dummy); expect(d.length).toBe(6); run(g, 1); g.hurt(d[0], g.human, 500, 'vk7', true, false, false); expect(d[0].alive).toBe(false); run(g, 2); expect(d[0].alive).toBe(true); expect(g.phase).toBe('live'); });
  it('replays identically from the same seed', () => { const go = () => { const g = make({ mode: 'tdm', human: false, seed: 9 }); run(g, 20); return JSON.stringify(g.actors.map((a) => [a.p.x, a.p.z, a.k])); }; expect(go()).toBe(go()); });
});
describe('adaptive bots', () => { it('ease off after losses and stay in range', () => { const g = make({ level: 'adaptive', adapt: 0.5, humanTeam: CT }); g.nudge(-0.1); expect(g.adapt).toBeCloseTo(0.4); g.nudge(-5); expect(g.adapt).toBe(0); g.nudge(9); expect(g.adapt).toBe(1); expect(T).toBe(0); }); });
