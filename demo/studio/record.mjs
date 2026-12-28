// Records takes of one moment of one game: node record.mjs '{"game":"rink-rush","moment":"decider","takes":3}'
// (finger: false leaves out the finger dot). The Studio on /developer starts this; it works by hand too. Needs the site
// running (BASE, http://localhost:3000 by default), Google Chrome and ffmpeg.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { takeScore } from "../../src/app/developer/dashboard/views/studio/highlight.ts";
import { studioGame } from "../../src/app/developer/dashboard/views/studio/games.ts";
import { FFMPEG, launch, record } from "../rec.mjs";
import { FINGER, letIn, makeRun } from "./kit.mjs";
import { TAKES, say, stamp, stoppable, workFolder, writeJson } from "./store.mjs";

const FPS = 60, TRIES = 8;
const ask = JSON.parse(process.argv[2]), game = studioGame(ask.game), moment = game?.moments.find((m) => m.id === ask.moment);
if (!moment) throw new Error(`no moment ${ask.moment} in ${ask.game}`);
const pilot = (await import(`./games/${game.slug}.mjs`)).default;
const finger = !!game.finger && ask.finger !== false, takes = Math.min(5, Math.max(1, ask.takes ?? 3)), dir = pilot.url.split("/")[1];
const seconds = typeof pilot.seconds === "function" ? pilot.seconds(moment.id) : pilot.seconds;

const work = workFolder(), browser = await launch();
let failed = 0, making = null;
stoppable(async () => { await browser.close(); if (making) rmSync(making, { recursive: true, force: true }); });
try {
  for (let n = 1; n <= takes; n++) {
    let kept = null;
    for (let tries = 1; tries <= TRIES && !kept; tries++) {
      say({ step: "take", n, of: takes, tries });
      const id = `${game.slug}-${moment.id}-${stamp()}`, out = join(TAKES, id), frames = join(work, "frames");
      making = out;
      mkdirSync(out, { recursive: true });
      let run, result = null;
      try {
        result = await record(browser, {
          name: id, url: pilot.url, mobile: pilot.mobile !== false, seconds, settle: pilot.settle ?? 1200, early: true, fps: FPS, crf: 17, preset: "veryfast", frames, out: join(out, "video.mp4"),
          initScript: `${finger ? FINGER : ""}\n${pilot.script?.(moment.id) ?? ""}`,
          prepare: async (page) => {
            // nothing the bot does is counted: no analytics, no accounts, no scores
            await page.route(/\/ingest\/|\/api\/|:4000\/|posthog\.com|googletagmanager|google-analytics/, (r) => r.abort());
            for (const file of pilot.inside ?? []) await letIn(page, dir, file, pilot.patch);
            run = makeRun(page, moment.id, finger, seconds * 1000);
          },
          setup: (page) => pilot.setup?.(page, run),
          // a take that went wrong is dropped before the slow part, which is making the video
          play: async (page) => { run.start(); try { await pilot.play(page, run); } catch (e) { run.bad(e.message.split("\n")[0]); } },
          keep: () => !run.why,
        });
      } catch (e) {
        run?.bad(e.message.split("\n")[0]);
      }
      if (run?.why || !result) {
        say({ step: "again", n, why: run?.why || "the recording failed" });
        rmSync(out, { recursive: true, force: true });
        continue;
      }
      const marks = result.marks.sort((a, b) => a.t - b.t), top = marks.reduce((a, m) => (!a || m.weight > a.weight ? m : a), null);
      spawnSync(FFMPEG, ["-y", "-ss", String(Math.max(0, (top?.t ?? 2) - 0.1)), "-i", join(out, "video.mp4"), "-frames:v", "1", "-vf", "scale=360:-1", "-q:v", "4", join(out, "poster.jpg")]);
      kept = { id, game: game.slug, moment: moment.id, at: Date.now(), duration: Math.round(result.dur * 100) / 100, fps: Math.round(result.fps), marks, score: takeScore(marks, result.dur) };
      writeJson(join(out, "take.json"), kept);
      making = null;
      say({ step: "done", n, id });
    }
    if (!kept) failed++;
  }
} finally {
  await browser.close();
}
if (failed) { say({ step: "failed", failed, of: takes }); process.exitCode = failed === takes ? 1 : 0; }
