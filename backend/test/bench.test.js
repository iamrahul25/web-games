// Mind Meter scores: input checks (no database needed).
import assert from "node:assert/strict";
import { test } from "node:test";
import { BENCH_TESTS, binOf, parseScore, validNick } from "../src/lib/bench.js";

const ID = "3f2b8c1e-5a6d-4e7f-8a9b-0c1d2e3f4a5b";
const ok = { anonId: ID, test: "reaction", score: 231.4, name: "Swift Otter 7" };

test("a fair score is kept, rounded", () => {
  assert.deepEqual(parseScore(ok), { ...ok, score: 231 });
});

test("unknown tests, impossible scores and bad ids are dropped", () => {
  assert.equal(parseScore({ ...ok, test: "iq" }), null);
  assert.equal(parseScore({ ...ok, score: 40 }), null); // faster than a nerve can carry the signal
  assert.equal(parseScore({ ...ok, test: "tap10", score: 400 }), null); // 40 taps a second: an auto-clicker
  assert.equal(parseScore({ ...ok, score: "fast" }), null);
  assert.equal(parseScore({ ...ok, anonId: "me" }), null);
  assert.equal(parseScore(null), null);
});

test("nicknames come only from the word lists", () => {
  assert.ok(validNick("Turbo Axolotl 42"));
  assert.ok(!validNick("Turbo Axolotl"));
  assert.ok(!validNick("Bad Words 1"));
  assert.ok(!validNick("Swift Otter 123"));
  assert.equal(parseScore({ ...ok, name: "<script>" }), null);
});

test("scores past the chart's ends land in its end bins", () => {
  const spec = BENCH_TESTS.reaction;
  const bins = (spec.hi - spec.lo) / spec.step;
  assert.equal(binOf(spec, 100), 0);
  assert.equal(binOf(spec, 5000), bins - 1);
  assert.equal(binOf(spec, 250), 7);
});
