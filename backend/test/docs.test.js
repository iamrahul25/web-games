// Every address of the API is in the table of README.md, and on the site map of the developer page.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");
const app = read("../src/app.js");

/** "GET /api/players/:id" for every route in the code. */
function routes() {
  const out = [...app.matchAll(/app\.(get|post|put|patch|delete)\(\s*"(\/api[^"]+)"/g)].map((m) => `${m[1].toUpperCase()} ${m[2]}`);
  for (const [, mount, router] of app.matchAll(/app\.use\("(\/api\/[^"]+)", (\w+)\)/g)) {
    const code = read(`../src/routes/${app.match(new RegExp(`\\{ ${router} \\} from "\\./routes/([^"]+)"`))[1]}`);
    const at = { [router]: mount };
    for (const [, from, path, name] of code.matchAll(/(\w+)\.use\("([^"]+)",(?: \w+,)* (\w+)\)/g)) at[name] = at[from] + path;
    for (const [, name, method, path] of code.matchAll(/^(\w+)\.(get|post|put|patch|delete)\(\s*"([^"]+)"/gm)) out.push(`${method.toUpperCase()} ${at[name]}${path === "/" ? "" : path}`);
  }
  return out.sort();
}

/** Without the one that only exists on a developer's computer. */
const deployed = () => routes().filter((r) => r !== "GET /api/public-config");

test("README.md lists every address", () => {
  const table = [...read("../README.md").matchAll(/^\| (GET|POST|PUT|PATCH|DELETE) \| `([^`?]+)[^`]*` \|/gm)].map((m) => `${m[1]} ${m[2]}`);
  assert.ok(deployed().length > 30);
  assert.deepEqual(table.sort(), deployed());
});

test("the developer page's site map lists every address", () => {
  const map = [...read("../../src/app/developer/site-map.ts").matchAll(/api\("(\w+)", "([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`);
  assert.deepEqual(map.sort(), deployed());
});
