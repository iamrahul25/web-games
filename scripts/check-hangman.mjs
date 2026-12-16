// Checks Hangman's word list: 1,000 different words of plain letters, each with a category, easiest first.
//   node scripts/check-hangman.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { cats, words } = createRequire(import.meta.url)("../public/hangman/words.js");

assert.equal(words.length, 1000);
assert.equal(new Set(words.map(([w]) => w)).size, 1000, "no word twice");
const used = new Set();
for (const [word, cat] of words) {
  assert.match(word, /^[A-Z]{3,12}$/, word);
  assert.ok(cats[cat], `${word} has no category`);
  used.add(cat);
}
assert.equal(used.size, cats.length, "every category has a word");

const TIERS = [["Easy", 0, 334], ["Medium", 334, 667], ["Hard", 667, 1000]];
for (const [name, from, to] of TIERS) {
  const list = words.slice(from, to);
  const letters = list.reduce((n, [w]) => n + w.length, 0) / list.length;
  console.log(`${name.padEnd(6)} levels ${from + 1}-${to}: ${letters.toFixed(1)} letters on average`);
}
console.log(`${words.length} words in ${cats.length} categories are fine.`);
