/**
 * Verifies every Trail level: the stored solution is a legal win and it is the only solution.
 *   npx tsx scripts/check-trail-levels.ts
 */
import { buildAdjacency, canExtend, checkpointMap, isSolved, solve } from "../src/games/trail/engine";
import { LEVELS } from "../src/games/trail/levels";

let failed = 0;
for (const l of LEVELS) {
  const adj = buildAdjacency(l);
  const numAt = checkpointMap(l);
  const path: number[] = [];
  let legal = true;
  for (const c of l.solution) {
    if (!canExtend(l, adj, numAt, path, c).ok) legal = false;
    path.push(c);
  }
  const res = solve(l, 2, 20_000_000);
  const ok = legal && isSolved(l, path) && !res.aborted && res.solutions.length === 1;
  if (!ok) failed++;
  console.log(
    `${ok ? "ok  " : "FAIL"} level ${String(l.id).padStart(2)} ${l.w}x${l.h} ${l.nums.length} numbers ${l.walls.length} walls` +
      ` · solutions=${res.solutions.length}${res.aborted ? "+ (aborted)" : ""} nodes=${res.nodes}${legal ? "" : " · stored solution illegal"}`,
  );
}
if (failed) {
  console.error(`${failed} level(s) failed`);
  process.exit(1);
}
console.log(`all ${LEVELS.length} levels ok`);
