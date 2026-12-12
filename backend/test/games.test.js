// The backend's game list must match the site's registry.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GAME_SLUGS, LEVELS } from "../src/games.js";

const registry = readFileSync(new URL("../../src/games/registry.ts", import.meta.url), "utf8");
const entries = [...registry.matchAll(/slug: "([^"]+)"[\s\S]*?status: "(\w+)"([\s\S]*?)\n {2}\}/g)];
const live = entries.filter((m) => m[2] === "live");

test("every live game on the site is known to the backend", () => {
  assert.deepEqual(live.map((m) => m[1]).toSorted(), [...GAME_SLUGS].toSorted());
});

test("level counts match the site's registry", () => {
  for (const [, slug, , rest] of live) assert.equal(LEVELS[slug], Number(rest.match(/levels: (\d+)/)?.[1] ?? 0), slug);
});
