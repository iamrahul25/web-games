import { expect, it } from './kit';
import { make, run } from './util';
import type { Level } from '../src/sim/bot';
const rounds = (l: Level, h: Level) => { const w = [0, 0]; for (let m = 0; m < 4; m++) { const g = make({ human: false, levels: [l, h], seed: 31 + m * 7, roundsToWin: 5 }); run(g, 1600, (x) => x.phase === 'over'); expect(g.phase).toBe('over'); for (const s of [0, 1]) w[g.swapped ? 1 - s : s] += g.score[s]; } return w; };
it('hard bots beat medium ones, and elite bots beat hard ones', () => { const [m, h] = rounds('medium', 'hard'), [h2, e] = rounds('hard', 'elite'); console.log(`        medium ${m} : ${h} hard, hard ${h2} : ${e} elite`); expect(h).toBeGreaterThan(m); expect(e).toBeGreaterThan(h2); });
