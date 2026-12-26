// Broadside bot check: plays each rank against random fleets and reports the mean shots it needs to sink a fleet.
// Stronger ranks must need fewer shots. Every rank meets the same fleets, and the seed is fixed, so a run always says the
// same. Run: npm run check:broadside [-- games seed]
import { createRequire } from 'node:module';
import { runParts } from './parts.mjs';
const require = createRequire(import.meta.url);
const E = require('../public/broadside/engine.js');

const GAMES = Number(process.argv[2]) || 600; // with 200, chance still swaps captain and admiral on the largest board for some seeds
const SEED = Number(process.argv[3]) || 1;
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const parts = [];
for (const n of E.SIZES) {
  for (const mode of ['classic', 'tactical']) parts.push(() => {
    const row = [];
    for (const level of E.LEVELS) {
      let total = 0;
      for (let g = 0; g < GAMES; g++) {
        Math.random = seeded(SEED * 100_003 + g); // the engine takes its chances from here
        const board = new E.Board(n, E.fleetFor(n), false);
        board.randomize();
        const bot = new E.Bot(level);
        const uses = E.usesFor(n);
        let charge = 0, turns = 0, missRun = 0;
        while (!board.allSunk()) {
          if (++turns > n * n * 2) throw new Error(`${level} on ${n}x${n} never finished`);
          const a = bot.choose({ board, mode, charge, uses });
          if (a.kind === 'shot') {
            const r = board.fire(a.x, a.y);
            if (r.result === 'repeat') throw new Error(`${level} fired twice at ${E.coord(a.x, a.y)}`);
            if (r.result === 'miss') { if (++missRun === 3) { missRun = 0; charge += E.CHARGE.missRun; } }
            else { missRun = 0; charge += E.CHARGE.hit + (r.result === 'sunk' ? E.CHARGE.sunk : 0); }
          } else {
            charge -= E.WEAPONS[a.kind].cost;
            if (uses[a.kind] !== undefined) uses[a.kind]--;
            if (a.kind === 'artillery') for (const [x, y] of board.artilleryCells(a.x, a.y)) board.fire(x, y);
            if (a.kind === 'sonar') board.sonarRead(a.x, a.y);
            if (a.kind === 'torpedo') {
              const run = board.torpedoRun(a.x, a.y, a.dir);
              for (const [x, y] of run.path) if (board.canFire(x, y) && board.occ[board.idx(x, y)] < 0) board.shot[board.idx(x, y)] = 1;
              if (run.impact) board.fire(...run.impact);
            }
          }
          charge = Math.min(E.CHARGE.max, charge);
        }
        total += turns;
      }
      row.push(total / GAMES);
    }
    const ok = row.every((v, i) => i === 0 || v < row[i - 1] + 0.5);
    if (!ok) process.exitCode = 1;
    console.log(`${n}x${n} ${mode.padEnd(8)} ${E.LEVELS.map((l, i) => `${l} ${row[i].toFixed(1)}`).join('  ')}${ok ? '' : '  <-- ranks out of order'}`);
  });
}
await runParts(import.meta.url, parts);
