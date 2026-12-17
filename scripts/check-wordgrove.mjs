// Checks Wordgrove's word list, scoring and 100 levels, then lets the bots play full games to see that the stronger ones win.
//   node scripts/check-wordgrove.mjs          (add a number to set the games per match, 4 by default, 0 for none)
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const WG = require("../public/wordgrove/engine.js");
const DATA = require("../public/wordgrove/data.js");
const GAMES = process.argv[2] === undefined ? 4 : Number(process.argv[2]);

const dicts = { full: WG.makeDict(DATA.dict.full), v35: WG.makeDict(DATA.dict.v35), v20: WG.makeDict(DATA.dict.v20) };
const code = (ch) => ch.charCodeAt(0) - 65;
/** Tiles for a word laid from square s going across (dir 0) or down (dir 1). */
const lay = (word, s, dir = 0) => [...word].map((ch, i) => [s + i * (dir ? WG.N : 1), code(ch), 0]);

// ---------- the word list ----------
for (const w of ["QI", "ZA", "GROVE", "WORD", "TREE", "QUIZ", "JUXTAPOSE"]) assert.ok(WG.hasWord(dicts.full, w), w);
for (const w of ["GROVX", "QQ", "AAAAA", "XYZZY"]) assert.ok(!WG.hasWord(dicts.full, w), w);
for (const w of ["TREE", "WORD"]) assert.ok(WG.hasWord(dicts.v20, w) && WG.hasWord(dicts.v35, w), `${w} in the bot lists`);

// ---------- scoring ----------
{
  const B = WG.newBoard();
  // the first word must cross the centre square, which doubles it: G3 R1 O1 V5 E1 = 11, doubled 22
  const first = WG.evaluate(dicts.full, B, lay("GROVE", WG.CENTER - 2));
  assert.ok(first.ok, first.err);
  assert.equal(first.score, 22);
  assert.ok(!WG.evaluate(dicts.full, B, lay("GROVE", 0)).ok, "the first word has to cover the centre");
  assert.ok(!WG.evaluate(dicts.full, B, lay("GROVX", WG.CENTER - 2)).ok, "not a word");
  WG.applyTiles(B, lay("GROVE", WG.CENTER - 2));
  assert.ok(!WG.evaluate(dicts.full, B, lay("TREE", 0)).ok, "later words have to join the board");
}

// ---------- levels ----------
assert.equal(DATA.levels.length, 100);
const tiers = ["easy", "medium", "hard", "elite"];
DATA.levels.forEach((lv, i) => {
  assert.equal(lv.n, i + 1);
  assert.equal(lv.tier, tiers[Math.floor(i / 25)]);
  assert.ok(["target", "long", "duel"].includes(lv.kind), `level ${lv.n} kind`);
  assert.equal(!!lv.boss, lv.n % 25 === 0, `level ${lv.n} boss`);
  if (lv.boss) assert.equal(lv.kind, "duel");
  if (lv.kind === "duel") assert.ok(WG.BOT_LEVELS[lv.bot], `level ${lv.n} bot`);
  if (lv.kind === "target") assert.ok(lv.goal < lv.s2 && lv.s2 < lv.s3, `level ${lv.n} star marks`);
  if (lv.kind === "long") assert.ok(lv.s3 <= lv.s2 && lv.s2 <= lv.turns, `level ${lv.n} turn marks`);
  // the start tiles come from the bag and every run of two or more letters is a word
  const B = WG.newBoard();
  const bag = WG.fullBag();
  for (const [s, L] of lv.start) {
    B.b[s] = L;
    const k = bag.indexOf(L);
    assert.ok(k >= 0, `level ${lv.n}: too many ${WG.ABC[L]}`);
    bag.splice(k, 1);
  }
  for (const dir of [0, 1]) {
    for (let line = 0; line < WG.N; line++) {
      let run = "";
      for (let k = 0; k <= WG.N; k++) {
        const s = dir ? k * WG.N + line : line * WG.N + k;
        const L = k < WG.N ? B.b[s] : -1;
        if (L >= 0) run += WG.ABC[L];
        else {
          if (run.length > 1) assert.ok(WG.hasWord(dicts.full, run), `level ${lv.n}: ${run}`);
          run = "";
        }
      }
    }
  }
});

// ---------- bot matches ----------
/** One full game; returns the two final scores. */
function game(a, b, seed) {
  const r = WG.rng(seed);
  const B = WG.newBoard();
  const bag = WG.shuffle(WG.fullBag(), r);
  const P = [a, b].map((level) => ({ level, rack: bag.splice(-7), score: 0 }));
  let turn = seed % 2, scoreless = 0;
  while (scoreless < 6) {
    const p = P[turn];
    const mv = WG.botMove(dicts, B, p.rack, p.level, r, bag.length);
    if (mv.type === "play") {
      const ev = WG.evaluate(dicts.full, B, mv.tiles);
      assert.ok(ev.ok, `${p.level} made a bad play: ${ev.err}`);
      WG.applyTiles(B, mv.tiles);
      for (const [, L, w] of mv.tiles) p.rack.splice(p.rack.indexOf(w ? WG.BLANK : L), 1);
      p.score += ev.score;
      scoreless = 0;
      while (p.rack.length < 7 && bag.length) p.rack.push(bag.pop());
      if (!p.rack.length) break;
    } else {
      if (mv.type === "swap") {
        for (const t of mv.tiles) p.rack.splice(p.rack.indexOf(t), 1);
        p.rack.push(...bag.splice(-mv.tiles.length));
        bag.push(...mv.tiles);
        WG.shuffle(bag, r);
      }
      scoreless++;
    }
    turn = 1 - turn;
  }
  return P.map((p) => p.score);
}
const results = [];
if (GAMES > 0) {
  for (const [strong, weak] of [["medium", "easy"], ["elite", "easy"], ["elite", "medium"]]) {
    let s = 0, w = 0;
    for (let g = 0; g < GAMES; g++) {
      const [a, b] = game(strong, weak, 1000 + g);
      s += a;
      w += b;
    }
    assert.ok(s > w, `${strong} should outscore ${weak}: ${s} to ${w}`);
    results.push(`${strong} vs ${weak}: ${s} points to ${w}`);
  }
}
console.log(["words, scoring and 100 levels: ok", ...results].join("; "));
