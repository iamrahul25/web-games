// Broadside bot check: plays each rank against random fleets and reports the mean shots it needs to sink a fleet.
// Stronger ranks must need fewer shots. Run: npm run check:broadside
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../public/broadside/engine.js');

const GAMES = Number(process.argv[2]) || 200;
let failed = false;

for (const n of E.SIZES) {
  for (const mode of ['classic', 'tactical']) {
    const row = [];
    for (const level of E.LEVELS) {
      let total = 0;
      for (let g = 0; g < GAMES; g++) {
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
    if (!ok) failed = true;
    console.log(`${n}x${n} ${mode.padEnd(8)} ${E.LEVELS.map((l, i) => `${l} ${row[i].toFixed(1)}`).join('  ')}${ok ? '' : '  <-- ranks out of order'}`);
  }
}
process.exit(failed ? 1 : 0);
