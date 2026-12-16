// Checks Hangman's word list: 1,000 different words of plain letters, each with a category, a one-word hint that does not
// give the word away and a short meaning, and with the word lengths that its difficulty promises.
//   node scripts/check-hangman.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { cats, words } = createRequire(import.meta.url)("../public/hangman/words.js");

assert.equal(words.length, 1000);
assert.equal(new Set(words.map(([w]) => w)).size, 1000, "no word twice");
const used = new Set();
for (const [word, cat, hint, meaning] of words) {
  assert.match(word, /^[A-Z]{3,12}$/, word);
  assert.ok(cats[cat], `${word} has no category`);
  assert.match(hint, /^[A-Za-z]{2,12}$/, `the hint of ${word} is one word`);
  const clue = hint.toUpperCase();
  assert.ok(!clue.includes(word) && !word.includes(clue), `the hint ${hint} gives ${word} away`);
  assert.match(meaning, /^[A-Z].{5,99}[.]$/, `the meaning of ${word} is one or two short sentences`);
  used.add(cat);
}
assert.equal(used.size, cats.length, "every category has a word");

// The same limits as TIERS in game.js, and the fewest and most letters of a word.
const TIERS = [["Easy", 0, 334, 3, 4], ["Medium", 334, 667, 5, 6], ["Hard", 667, 1000, 7, 12]];
for (const [name, from, to, least, most] of TIERS) {
  const list = words.slice(from, to);
  for (const [w] of list) assert.ok(w.length >= least && w.length <= most, `${w} does not belong in ${name}`);
  const letters = list.reduce((n, [w]) => n + w.length, 0) / list.length;
  console.log(`${name.padEnd(6)} levels ${from + 1}-${to}: ${letters.toFixed(1)} letters on average`);
}
console.log(`${words.length} words in ${cats.length} categories are fine.`);
