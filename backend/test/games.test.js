// The backend's game list (npm run gen:games) must match the files of the site's games.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { BEST_MAX, ENDLESS, GAME_SLUGS, LEVELS } from "../src/games.js";

const dir = new URL("../../src/games/entries/", import.meta.url);
const entries = readdirSync(dir).map((f) => readFileSync(new URL(f, dir), "utf8").match(/slug: "([^"]+)"[\s\S]*?status: "(\w+)"([\s\S]*?)\n\};/));
const live = entries.filter((m) => m[2] !== "soon"); // drafts too: they are tested with a local backend

test("every game and draft of the site is known to the backend", () => {
  assert.deepEqual(live.map((m) => m[1]).toSorted(), [...GAME_SLUGS].toSorted());
});

test("level counts match the site's", () => {
  for (const [, slug, , rest] of live) assert.equal(LEVELS[slug], Number(rest.match(/levels: (\d+)/)?.[1] ?? 0), slug);
});

test("every endless game has a highest score, and only games have one", () => {
  for (const slug of ENDLESS) assert.ok(BEST_MAX[slug] > 0, `${slug} has no BEST_MAX`);
  for (const slug of Object.keys(BEST_MAX)) assert.ok(GAME_SLUGS.has(slug), slug);
});
