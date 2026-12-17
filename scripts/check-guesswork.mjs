// Checks Guesswork's word lists, how guesses are marked (repeated letters included), hard mode and the daily words.
//   node scripts/check-guesswork.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const GW = require("../public/guesswork/engine.js");
const WORDS = require("../public/guesswork/words.js");

// ---------- the word lists ----------
const answers = WORDS.answers.split(" ");
assert.equal(WORDS.valid.length % GW.LEN, 0, "the guess list packs whole words");
const valid = new Set();
for (let i = 0; i < WORDS.valid.length; i += GW.LEN) valid.add(WORDS.valid.slice(i, i + GW.LEN));
assert.equal(valid.size, WORDS.valid.length / GW.LEN, "no word is in the guess list twice");
assert.equal(new Set(answers).size, answers.length, "no answer is listed twice");
for (const w of answers) {
  assert.match(w, /^[A-Z]{5}$/, w);
  assert.ok(valid.has(w), `${w} can be guessed`);
}
for (const w of valid) assert.match(w, /^[A-Z]{5}$/, w);
assert.ok(answers.length >= 500, "enough answers");

// ---------- marking ----------
const m = (g, a) => GW.mark(g, a).join("");
assert.equal(m("CRANE", "AGREE"), "appac");
assert.equal(m("AGREE", "AGREE"), "ccccc");
assert.equal(m("EERIE", "EAGLE"), "caaac", "an E already matched in place is not counted again");
assert.equal(m("LEDGE", "EAGLE"), "ppapc");
assert.equal(m("SPEED", "ABIDE"), "aapap", "only one E is gold when the answer has one");
assert.equal(m("ALLOT", "LLAMA"), "pcpaa", "the second L is green, the first is gold for the other L");
assert.equal(m("MAMMA", "AMASS"), "ppaap", "three Ms against one: only the first is gold; both As are gold");

// ---------- hard mode ----------
assert.equal(GW.hardProblem("CRANE", ["EERIE"], "EAGLE"), "1st letter must be E");
assert.equal(GW.hardProblem("ELDER", ["EERIE"], "EAGLE"), "5th letter must be E");
assert.equal(GW.hardProblem("EAGLE", ["EERIE"], "EAGLE"), "");
assert.equal(GW.hardProblem("STING", ["CRANE"], "AGREE"), "5th letter must be E");
assert.equal(GW.hardProblem("TABLE", ["CRANE"], "AGREE"), "Guess must contain R");
assert.equal(GW.hardProblem("RAGEE", ["CRANE"], "AGREE"), "");
assert.equal(GW.hardProblem("LEAKE", ["LEDGE"], "EAGLE"), "Guess must contain G");
assert.equal(GW.hardProblem("ELGAE", ["EERIE", "LEDGE"], "EAGLE"), "", "hints from every earlier row are met (the word list is checked apart)");
assert.equal(GW.hardProblem("ANYTHING", [], "EAGLE"), "", "nothing is asked before the first guess");

// ---------- the daily words ----------
const order = GW.dailyOrder(answers.length);
assert.deepEqual([...order].sort((a, b) => a - b), answers.map((_, i) => i), "the daily order uses every answer once");
assert.deepEqual(GW.dailyOrder(answers.length), order, "the daily order is the same every time");
const run = new Set();
for (let day = 1; day <= answers.length; day++) run.add(GW.dailyIndex(order, day));
assert.equal(run.size, answers.length, "no daily word repeats until the list is used up");
assert.equal(GW.dailyIndex(order, answers.length + 1), GW.dailyIndex(order, 1), "then the list starts over");
assert.equal(GW.dayOf(new Date(2026, 0, 1, 23, 30)), 1);
assert.equal(GW.dayOf(new Date(2026, 0, 2, 0, 5)), 2);
assert.equal(GW.dayOf(new Date(2026, 2, 30, 12)), 89, "a clock change in between does not shift the day");
assert.equal(GW.dayOf(new Date(2026, 11, 18)), 352);

// ---------- stars ----------
assert.deepEqual([1, 2, 3, 4, 5, 6].map(GW.starsFor), [3, 3, 3, 2, 2, 1]);

console.log(`ok   ${answers.length} answers and ${valid.size} guesses, marking, hard mode and ${answers.length} daily words check out`);
