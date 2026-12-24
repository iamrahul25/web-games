/**
 * Runs the project's checks side by side: types, lint, the backend's tests and every check:<name> of package.json, so a
 * new game's check joins by itself. GitHub runs the same after every push (.github/workflows/check.yml).
 *
 *   npm run check                    everything, with short versions of the slow simulations (a few minutes)
 *   npm run check -- --full          the simulations at full length (long: for a change to a game's bots or levels)
 *   npm run check -- wiring ludo     only these
 *   npm run check -- --shard 1/4     one part of the work, for running it on several machines
 *
 * CHECK_LIMIT sets how many run at once.
 */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { resolve } from "node:path";

process.chdir(resolve(import.meta.dirname, ".."));
const args = process.argv.slice(2);
const full = args.includes("--full");
const [part, parts] = args.includes("--shard") ? args[args.indexOf("--shard") + 1].split("/").map(Number) : [1, 1];
const asked = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--shard");

/** Arguments that make a slow simulation short: fewer games, or only some levels. The rules are always tested in full. */
const SHORT = {
  fickle: "1 3 13 15 17 29 41 46 49 55", levels: "1 5 10 15 20 25 30 35 40 45 50", deedhaven: "2", "moon-market": "2", "business-tycoon": "2",
  "crater-duel": "1", "corner-pocket": "0", carrom: "6", "hop-and-crown": "1", "bumper-cup": "1",
};
const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
const jobs = [
  ["types", "npx next typegen && npx tsc --noEmit --incremental false"],
  ["lint", "npx eslint . --quiet"],
  ["backend", "npm test --prefix backend"],
  ...Object.keys(scripts).filter((k) => k.startsWith("check:")).map((k) => [k.slice(6), `npm run -s ${k}${!full && SHORT[k.slice(6)] ? ` -- ${SHORT[k.slice(6)]}` : ""}`]),
];
for (const name of asked) if (!jobs.some(([n]) => n === name)) throw new Error(`There is no check called "${name}". There are: ${jobs.map(([n]) => n).join(", ")}`);
const mine = jobs.filter(([name]) => !asked.length || asked.includes(name)).filter((_, i) => i % parts === part - 1);

const limit = Number(process.env.CHECK_LIMIT) || Math.max(2, Math.floor(availableParallelism() / 2));
const failed = [], queue = [...mine], started = Date.now();
const secs = (t) => `${((Date.now() - t) / 1000).toFixed(0)} s`;
const run = ([name, command]) =>
  new Promise((done) => {
    const t = Date.now();
    let text = "";
    // Checks that split themselves up (scripts/parts.mjs and others) get few processes here: many checks run already.
    const p = spawn(command, { shell: true, env: { ...process.env, CHECK_JOBS: process.env.CHECK_JOBS ?? (full ? "4" : "2") } });
    p.stdout.on("data", (d) => (text += d));
    p.stderr.on("data", (d) => (text += d));
    p.on("close", (code) => {
      console.log(`${code ? "FAIL" : "ok  "}  ${name.padEnd(20)} ${secs(t)}`);
      if (code) failed.push({ name, command, text });
      done();
    });
  });
await Promise.all(Array.from({ length: limit }, async () => { while (queue.length) await run(queue.shift()); }));

for (const { name, command, text } of failed) console.log(`\n---------- ${name}: ${command}\n${text.trim().split("\n").slice(-60).join("\n")}`);
console.log(failed.length ? `\n${failed.length} of ${mine.length} checks failed: ${failed.map((f) => f.name).join(", ")}` : `\nAll ${mine.length} checks pass, in ${secs(started)}`);
process.exitCode = failed.length ? 1 : 0;
