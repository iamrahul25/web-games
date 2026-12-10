// Checks every Loot Lasso level: parses it, makes sure Rocco can reach each needed item without touching
// anything else, and prints the estimated rope and the budget. Run: npm run check:lasso
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const E = require('../public/loot-lasso/engine.js');
const ctx = { window: {} };
vm.runInNewContext(readFileSync(new URL('../public/loot-lasso/levels.js', import.meta.url), 'utf8'), ctx);
const LV = ctx.window.LASSO_LEVELS;

let bad = 0;
LV.forEach((def, i) => {
  const L = E.parse(def, i);
  const issues = [];
  // overlap checks
  for (const a of L.items) {
    if (a.x - a.r < 4 || a.x + a.r > E.W - 4 || a.y + a.r > E.H - 4) issues.push(`${a.type} off the field`);
    for (const b of L.items) if (a.id < b.id && E.dist(a.x, a.y, b.x, b.y) < a.r + b.r + 4) issues.push(`${a.type}/${b.type} overlap`);
    for (const w of [...L.walls, ...L.lavas]) if (E.inRect(a.x, a.y, w, a.r)) issues.push(`${a.type} inside a wall/lava`);
    for (const t of L.thorns) if (E.dist(a.x, a.y, t.x, t.y) < a.r + t.r + 6) issues.push(`${a.type} touches a thorn`);
  }
  // moving hazards need room: the rope must be able to wrap any item without entering their reach
  for (const a of L.items) {
    for (const f of L.flames) if (E.inRect(a.x, a.y, E.flameRect(f, 1), a.r + E.ROPE_R + 12)) issues.push(`${a.type} too close to a fire vent`);
    for (const sw of L.saws) {
      const d = sw.kind === 'line' ? E.segDist(a.x, a.y, sw.ax, sw.ay, sw.bx, sw.by).d : Math.abs(E.dist(a.x, a.y, sw.cx, sw.cy) - sw.R);
      if (d < a.r + sw.r + E.ROPE_R + 12) issues.push(`${a.type} too close to a saw track`);
    }
  }
  const needN = L.items.filter((it) => L.need.includes(it.type)).length;
  if (!needN) issues.push('nothing needed');
  for (const n of L.need) if (!L.items.some((it) => it.type === n)) issues.push(`needs ${n} but has none`);
  const r = E.estimate(L);
  if (!r.ok) issues.push(`unreachable: ${r.unreachable.map((id) => L.items[id].type + '#' + id).join(', ')}`);
  const sol = r.ok ? E.solve(L) : null;
  if (r.ok && !sol) issues.push('no loop found');
  else if (sol && !sol.ok) issues.push('traced loop holds the wrong items');
  const b = sol ? E.budget(L, sol.len) : { total: 0, s3: 0, s2: 0 };
  if (issues.length) bad++;
  console.log(`${String(i + 1).padStart(2)} ${def.name.padEnd(14)} need ${L.need.join('+').padEnd(20)} items ${String(L.items.length).padStart(2)} loop ${String(Math.round(sol ? sol.len : 0)).padStart(5)} rope ${String(b.total).padStart(5)} 3*<=${b.s3} 2*<=${b.s2}${issues.length ? '  !! ' + [...new Set(issues)].join('; ') : ''}`);
});
if (bad) { console.error(`\n${bad} level(s) with problems`); process.exit(1); }
console.log('\nAll levels OK');
