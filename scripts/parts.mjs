/**
 * Runs the independent parts of a long check side by side, each in a process of its own.
 *
 *   await runParts(import.meta.url, [() => {...}, () => {...}]);
 *
 * The script starts itself once per part (CHECK_PART says which one it is) with the same arguments. What the parts print
 * comes out in their order, and the check fails when one of them does. CHECK_JOBS sets how many run at once.
 */
import { spawn } from "node:child_process";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";

/** This process runs one part only: the parent has already said what comes before. */
export const isPart = process.env.CHECK_PART !== undefined;
const atOnce = Number(process.env.CHECK_JOBS) || Math.max(1, Math.min(4, Math.floor(availableParallelism() / 2)));

export async function runParts(url, parts) {
  if (isPart) return parts[Number(process.env.CHECK_PART)]();
  const out = new Array(parts.length), queue = parts.map((_, i) => i);
  let shown = 0, failed = 0;
  const run = (i) =>
    new Promise((done) => {
      const p = spawn(process.execPath, [fileURLToPath(url), ...process.argv.slice(2)], { env: { ...process.env, CHECK_PART: String(i) }, stdio: ["ignore", "pipe", "pipe"] });
      let text = "";
      p.stdout.on("data", (d) => (text += d));
      p.stderr.on("data", (d) => (text += d));
      p.on("close", (code) => {
        if (code !== 0) failed++;
        out[i] = text;
        while (shown < out.length && out[shown] !== undefined) process.stdout.write(out[shown++]);
        done();
      });
    });
  await Promise.all(Array.from({ length: Math.min(atOnce, parts.length) }, async () => { while (queue.length) await run(queue.shift()); }));
  if (failed) {
    console.error(`${failed} of ${parts.length} parts failed`);
    process.exitCode = 1;
  }
  return failed;
}
