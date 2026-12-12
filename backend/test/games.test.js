// The backend's game list must match the site's registry.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GAME_SLUGS } from "../src/games.js";

test("every live game on the site is known to the backend", () => {
  const registry = readFileSync(new URL("../../src/games/registry.ts", import.meta.url), "utf8");
  const live = [...registry.matchAll(/slug: "([^"]+)"[\s\S]*?status: "(\w+)"/g)].filter((m) => m[2] === "live").map((m) => m[1]);
  assert.deepEqual(live.toSorted(), [...GAME_SLUGS].toSorted());
});
