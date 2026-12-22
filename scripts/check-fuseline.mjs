/**
 * Checks Fuseline (games-src/fuseline): types, that public/fuseline was built from this source, and its tests, all side by side: rules,
 * economy, collision, navigation, progress, the account save, and bots of a higher level beating a lower one.
 */
import { spawn } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { build } from "esbuild";

const run = (name, args) => new Promise((done) => {
  const p = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  p.stdout.on("data", (d) => (out += d));
  p.stderr.on("data", (d) => (out += d));
  p.on("close", (code) => { console.log(`${code ? "FAIL" : "PASS"}  ${name}`); if (out.trim()) console.log(out.trimEnd()); done(code === 0); });
});
const tests = readdirSync("games-src/fuseline/tests").filter((f) => f.endsWith(".test.ts"));
const results = await Promise.all([
  run("types", ["node_modules/typescript/bin/tsc", "-p", "games-src/fuseline"]),
  ...tests.map((f) => run(f, ["--import", "tsx", `games-src/fuseline/tests/${f}`])),
  (async () => {
    const { outputFiles } = await build({ entryPoints: { game: "games-src/fuseline/src/main.ts" }, outdir: "public/fuseline", bundle: true, minify: true, format: "esm", target: "es2022", loader: { ".woff2": "file" }, assetNames: "fonts/[name]", legalComments: "none", write: false });
    const js = outputFiles.find((f) => f.path.endsWith("game.js")).text, ok = readFileSync("public/fuseline/game.js", "utf8").replaceAll("\r\n", "\n").endsWith(js);
    console.log(ok ? "PASS  public/fuseline is up to date" : "FAIL  public/fuseline is older than its source: npm run build:fuseline");
    return ok;
  })(),
]);
if (results.includes(false)) process.exit(1);
console.log("PASS  fuseline");
