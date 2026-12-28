// Makes a finished video of a take: node export.mjs '{"take":"<id>","from":2,"to":14,"hookOn":true,"hook":"…","name":true,"cta":true,"outro":"short","title":"Rink Rush"}'
// Every text and the outro is optional. The take itself stays as it was, so the same one can be exported again with other
// words. spots moves and sizes them: {"hook":{"x":180,"y":130,"size":1.2}}, in a 360x640 picture. Needs the site running for the texts' font and the game's icon. The Studio on /developer starts this.
import { spawn, spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";
import { CAPTION_CSS, OUTROS, PIECES, cleanSpot, firstSpots, pieceHtml, pieces } from "../../src/app/developer/dashboard/views/studio/captions.ts";
import { studioGame } from "../../src/app/developer/dashboard/views/studio/games.ts";
import { BASE, FFMPEG, launch } from "../rec.mjs";
import { TAKES, VIDEOS, readJson, say, stamp, stoppable, workFolder, writeJson } from "./store.mjs";

const FADE = 0.18, END = join(import.meta.dirname, "..", "end-outro", "oolo-outro.mp4");
const ask = JSON.parse(process.argv[2]), take = readJson(join(TAKES, ask.take, "take.json")), game = studioGame(take.game);
const from = Math.max(0, Math.min(ask.from, take.duration - 1)), to = Math.min(take.duration, Math.max(from + 1, ask.to)), length = to - from;
const extras = { hookOn: !!ask.hookOn, hook: String(ask.hook ?? ""), name: !!ask.name, spots: Object.fromEntries(PIECES.map((p) => [p, cleanSpot(p, ask.spots?.[p], firstSpots(game.tag)[p])])), cta: !!ask.cta, outro: ask.outro ?? "none" };
const outro = OUTROS[extras.outro], work = workFolder(), shown = pieces(extras, length), title = ask.title || game.slug;

let file = "", open = null, ff = null;
stoppable(async () => { ff?.kill(); await open?.close(); if (file) rmSync(file, { force: true }); });

// a picture of each text, on nothing
if (shown.length) {
  say({ step: "words" });
  const browser = (open = await launch());
  try {
    const page = await (await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 })).newPage();
    // a page of the site's own origin, so that its fonts load; everything on it is replaced
    await page.route("**/studio-words", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><style>html,body{margin:0;background:transparent}${CAPTION_CSS}</style><div class="sv" id="sv"></div>` }));
    await page.goto(`${BASE}/studio-words`);
    for (const { piece } of shown) {
      await page.evaluate(async (html) => {
        document.getElementById("sv").innerHTML = html;
        await Promise.all([document.fonts.load('700 30px "Studio Fredoka"'), document.fonts.load('600 12px "Studio Fredoka"'), ...[...document.images].map((i) => i.decode())]);
        if (!document.fonts.check('700 30px "Studio Fredoka"')) throw new Error("the captions' font did not load");
      }, pieceHtml(piece, extras, { title, sub: game.sub, icon: `/icons/${game.slug}.svg` }));
      await page.screenshot({ path: join(work, `${piece}.png`), omitBackground: true });
    }
  } finally {
    await browser.close();
  }
}

say({ step: "video", done: 0 });
const id = `${take.game}-${take.moment}-${stamp()}`, total = length + (outro.to - outro.from);
file = join(VIDEOS, `${id}.mp4`);
const sound = spawnSync(FFMPEG, ["-hide_banner", "-i", join(TAKES, ask.take, "video.mp4")]).stderr.toString().includes("Audio:");
const args = ["-y", "-hide_banner", "-ss", from.toFixed(3), "-t", length.toFixed(3), "-i", join(TAKES, ask.take, "video.mp4")];
for (const p of shown) args.push("-loop", "1", "-framerate", "60", "-t", length.toFixed(3), "-i", join(work, `${p.piece}.png`));
const f = ["[0:v]setpts=PTS-STARTPTS,fps=60,format=yuv420p[v0]"];
shown.forEach((p, i) => {
  // fades in (the hook is there from the first frame) and out, and comes up a little as it does
  const first = p.from === 0, last = p.to >= length - 0.01;
  const fades = [first ? "" : `fade=t=in:st=${p.from.toFixed(3)}:d=${FADE}:alpha=1`, last ? "" : `fade=t=out:st=${(p.to - FADE).toFixed(3)}:d=${FADE}:alpha=1`].filter(Boolean);
  f.push(`[${i + 1}:v]format=rgba${fades.length ? "," + fades.join(",") : ""}[p${i}]`);
  const rise = first ? "0" : `'36*pow(1-clip((t-${p.from.toFixed(3)})/0.26,0,1),3)'`;
  f.push(`[v${i}][p${i}]overlay=x=0:y=${rise}:enable='between(t,${p.from.toFixed(3)},${p.to.toFixed(3)})':eof_action=pass[v${i + 1}]`);
});
const v = `v${shown.length}`;
// the same loudness for every game, and no click at the cut
const quiet = "anullsrc=r=48000:cl=stereo";
f.push(sound ? `[0:a]asetpts=PTS-STARTPTS,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo,apad,atrim=0:${length.toFixed(3)},afade=t=in:d=0.04,afade=t=out:st=${(length - 0.22).toFixed(3)}:d=0.22[a0]` : `${quiet},atrim=0:${length.toFixed(3)}[a0]`);
if (outro.to > outro.from) {
  args.push("-ss", String(outro.from), "-t", String(outro.to - outro.from), "-i", END);
  const n = shown.length + 1;
  f.push(`[${n}:v]setpts=PTS-STARTPTS,fps=60,scale=1080:1920,setsar=1,format=yuv420p[ov]`, `[${n}:a]asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo[oa]`, `[${v}]setsar=1[vs]`, "[vs][a0][ov][oa]concat=n=2:v=1:a=1[outv][outa]");
} else f.push(`[${v}]setsar=1[outv]`, "[a0]anull[outa]");
args.push("-filter_complex", f.join(";"), "-map", "[outv]", "-map", "[outa]", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "60", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-t", total.toFixed(3), "-progress", "pipe:1", "-nostats", file);

let log = "";
const code = await new Promise((resolve) => {
  ff = spawn(FFMPEG, args);
  ff.stdout.on("data", (d) => { const m = [...d.toString().matchAll(/out_time_us=(\d+)/g)].pop(); if (m) say({ step: "video", done: Math.min(1, m[1] / 1e6 / total) }); });
  ff.stderr.on("data", (d) => { log = (log + d).slice(-3000); });
  ff.on("error", (e) => { log += e.message; resolve(1); });
  ff.on("close", resolve);
});
if (code) { rmSync(file, { force: true }); throw new Error(`ffmpeg failed: ${log.trim().split("\n").slice(-4).join(" | ")}`); }
spawnSync(FFMPEG, ["-y", "-ss", String(Math.min(0.6, length / 2)), "-i", file, "-frames:v", "1", "-vf", "scale=360:-1", "-q:v", "4", join(VIDEOS, `${id}.jpg`)]);
writeJson(join(VIDEOS, `${id}.json`), { id, take: ask.take, game: take.game, moment: take.moment, at: Date.now(), duration: Math.round(total * 10) / 10, extras });
say({ step: "done", id });
