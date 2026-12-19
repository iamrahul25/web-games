// Checks the Dockfall rules: bags, turns, holding, full rows, T-spins, scores, saves and the four modes. Then a bot plays.
//   node scripts/check-dockfall.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { Game, SHAPES, W, H } = createRequire(import.meta.url)("../public/dockfall/engine.js");

/** Puts rows at the bottom of the hold, '.' is empty. */
const pile = (g, ...rows) => rows.forEach((row, i) => [...row].forEach((c, x) => (g.b[H - rows.length + i][x] = c === "." ? null : { t: c, m: 0, g: 0 })));
const listen = (mode, start, seed) => {
  const log = [];
  const g = new Game(mode, start, (type, e) => log.push([type, e]), seed);
  return { g, last: (type) => log.filter((l) => l[0] === type).pop()?.[1] };
};

// every seven pieces hold each shape once
{
  const g = new Game("endless", 1, null, 5);
  const seen = Array.from({ length: 70 }, () => { const t = g.q.shift(); g.refill(); return t; });
  for (let i = 0; i < 70; i += 7) assert.equal(new Set(seen.slice(i, i + 7)).size, 7);
}

// four rows at once, twice in a row
{
  const { g, last } = listen("endless", 1, 1);
  for (const pts of [800, 1250]) {
    pile(g, "J.........", ...Array(4).fill("IIIIIIIII."));
    g.state = "play";
    g.spawn("I");
    g.rotate(1);
    while (g.move(1));
    const before = g.score, drop = (g.ghostY() - g.p.y) * 2;
    g.hardDrop();
    assert.equal(g.state, "clear");
    g.tick(500);
    assert.equal(last("clear").n, 4);
    assert.equal(last("clear").pts, pts);
    assert.equal(g.score - before, pts + drop);
    assert.equal(g.b[H - 1][0].t, "J", "what was on top comes down");
  }
  assert.equal(g.lines, 8);
}

// an emptied hold earns a bonus
{
  const { g, last } = listen("endless", 1, 1);
  pile(g, ...Array(4).fill("IIIIIIIII."));
  g.spawn("I");
  g.rotate(1);
  while (g.move(1));
  g.hardDrop();
  assert.equal(last("clear").empty, true);
  assert.equal(last("clear").pts, 800 + 2000);
}

// a T turned into its slot under an overhang
{
  const { g, last } = listen("endless", 1, 1);
  pile(g, "...I......", "III...IIII", "IIII.IIIII");
  g.spawn("T");
  Object.assign(g.p, { r: 1, x: 3, y: H - 3 });
  if (!g.fits("T", 1, 3, H - 3)) g.p.x = 4;
  g.rotate(1);
  assert.equal(g.p.r, 2);
  g.lock();
  assert.equal(last("clear").spin, 2);
  assert.equal(last("clear").n, 2);
}

// sliding to and fro cannot hold a piece up for ever
{
  const g = new Game("endless", 1, null, 3);
  g.spawn("T");
  while (g.down());
  let ms = 0;
  while (!g.pieces && ms < 30000) { g.move((ms / 16) % 2 ? 1 : -1); g.tick(16); ms += 16; }
  assert(ms < 1000, `held up for ${ms} ms`);
}

// random play in every mode: pieces stay inside, and a save comes back the same
for (const mode of ["endless", "calm", "rush", "tide"]) {
  const g = new Game(mode, 10, null, 99);
  g.begin();
  for (let i = 1; g.state !== "over" && i < 20000; i++) {
    const r = Math.random();
    if (r < 0.2) g.rotate([1, -1, 2][i % 3]);
    else if (r < 0.5) g.move(i % 2 ? 1 : -1);
    else if (r < 0.53) g.hardDrop();
    else if (r < 0.56) g.hold();
    else if (r < 0.6) g.softStep();
    g.tick(16);
    if (g.p && g.state === "play") assert(g.fits(g.p.t, g.p.r, g.p.x, g.p.y));
    assert.equal(g.b.length, H);
    if (i % 300 || g.state === "over") continue;
    const s = g.save(), back = Game.load(JSON.parse(JSON.stringify(s)));
    assert.equal(back.score, g.score);
    assert.equal(back.lines, g.lines);
    back.begin();
    if (s.p) assert.equal(back.p.t, s.p);
  }
  if (mode === "calm") assert.notEqual(g.state, "over", "calm water can't be lost");
}
assert.equal(Game.load({ mode: "endless", b: "broken" }), null);

/** The best landing for the piece in play: low, flat and without holes. */
function best(g) {
  let top = null;
  const p = g.p;
  for (let r = 0; r < 4; r++) for (let x = -2; x < W; x++) {
    if (!g.fits(p.t, r, x, p.y)) continue;
    let y = p.y;
    while (g.fits(p.t, r, x, y + 1)) y++;
    const b = g.b.map((row) => row.map(Boolean));
    for (const c of SHAPES[p.t][r]) if (y + c.y >= 0) b[y + c.y][x + c.x] = true;
    const left = b.filter((row) => !row.every(Boolean)), full = H - left.length;
    while (left.length < H) left.unshift(Array(W).fill(false));
    let holes = 0, sum = 0, rough = 0, prev = -1;
    for (let i = 0; i < W; i++) {
      let t = left.findIndex((row) => row[i]);
      if (t < 0) t = H;
      for (let j = t; j < H; j++) if (!left[j][i]) holes++;
      sum += H - t;
      if (prev >= 0) rough += Math.abs(H - t - prev);
      prev = H - t;
    }
    const score = 0.76 * full - 0.51 * sum - 0.9 * holes - 0.18 * rough;
    if (!top || score > top.score) top = { score, r, x };
  }
  return top;
}
for (const mode of ["endless", "rush", "tide"]) {
  const { g, last } = listen(mode, 1, 42);
  g.begin();
  while (g.state !== "over" && g.pieces < 1500) {
    if (g.state === "clear") { g.tick(16); continue; }
    const to = best(g);
    for (let i = 0; i < 4 && g.p.r !== to.r; i++) g.rotate(1);
    for (let i = 0; i < W && g.p.x !== to.x; i++) g.move(Math.sign(to.x - g.p.x));
    g.tick(120);
    if (g.p && g.state === "play") g.hardDrop();
    if (g.state === "clear") continue;
    // the parts of one piece always know about each other
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = g.b[y][x];
      if (c && c.m & 2) assert(g.b[y][x + 1].m & 8);
      if (c && c.m & 4) assert(g.b[y + 1][x].m & 1);
    }
  }
  if (mode === "endless") assert(g.lines > 100, "the bot lasts");
  if (mode === "rush") assert.equal(last("over"), "done");
  if (mode === "tide") { assert.equal(last("over"), "time"); assert.equal(g.ms, 120000); }
  console.log(`${mode.padEnd(8)} ${g.pieces} pieces, ${g.lines} rows, ${g.score} points`);
}
console.log("Dockfall rules OK");
