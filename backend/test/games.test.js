// The backend's game list must match the site's registry.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BEST_MAX, ENDLESS, GAME_SLUGS, LEVELS } from "../src/games.js";

const registry = readFileSync(new URL("../../src/games/registry.ts", import.meta.url), "utf8");
const entries = [...registry.matchAll(/slug: "([^"]+)"[\s\S]*?status: "(\w+)"([\s\S]*?)\n {2}\}/g)];
const live = entries.filter((m) => m[2] !== "soon"); // drafts too: they are tested with a local backend

test("every game and draft of the site is known to the backend", () => {
  assert.deepEqual(live.map((m) => m[1]).toSorted(), [...GAME_SLUGS].toSorted());
});

test("level counts match the site's registry", () => {
  for (const [, slug, , rest] of live) assert.equal(LEVELS[slug], Number(rest.match(/levels: (\d+)/)?.[1] ?? 0), slug);
});

test("every endless game has a highest score, and only games have one", () => {
  for (const slug of ENDLESS) assert.ok(BEST_MAX[slug] > 0, `${slug} has no BEST_MAX`);
  for (const slug of Object.keys(BEST_MAX)) assert.ok(GAME_SLUGS.has(slug), slug);
});
