/**
 * The Studio's server part, for /developer#studio: starts the recorder in demo/studio and hands out its files. It only
 * answers on a computer that runs `npm run dev`, to that computer itself; everywhere else it is a 404.
 *
 *   GET  state                      the takes, the finished videos and the running job
 *   GET  file/takes/<id>/video.mp4  file/takes/<id>/poster.jpg  file/videos/<id>.mp4|jpg (?download)
 *   POST record | export            starts a job (one at a time)        POST cancel   POST delete {kind, id}
 */
import { type ChildProcess, spawn } from "node:child_process";
import { createReadStream, existsSync } from "node:fs";
import { readFile, readdir, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import type { ExportAsk, Job, RecordAsk, StudioState, Take, Video } from "@/app/developer/dashboard/views/studio/api";
import { HOOK_MAX, OUTROS } from "@/app/developer/dashboard/views/studio/captions";
import { studioGame } from "@/app/developer/dashboard/views/studio/games";
import { GAMES } from "@/games/registry";

type Ctx = { params: Promise<{ path: string[] }> };

const ID = /^[a-z0-9-]{1,80}$/;
const TYPES = { mp4: "video/mp4", jpg: "image/jpeg" } as const;
const studio = (...parts: string[]) => join(/* turbopackIgnore: true */ process.cwd(), "demo", "studio", ...parts);

/** Survives a reload of this file while a job runs. */
const live = globalThis as unknown as { ooloStudio?: { job: Job | null; child: ChildProcess | null } };
const now = () => (live.ooloStudio ??= { job: null, child: null });

const no = (status: number, error: string) => Response.json({ error }, { status });

/** Only for a page of this computer's own dev server. */
function allowed(request: Request) {
  if (process.env.NODE_ENV !== "development") return false;
  const host = request.headers.get("host") ?? "";
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return false;
  // another website open in the same browser can't start anything here, or look at the files
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  if (request.method === "GET") return true;
  return request.headers.get("origin") === `http://${host}`;
}

const readJson = async <T,>(file: string): Promise<T | null> => readFile(file, "utf8").then((t) => JSON.parse(t) as T, () => null);
const list = (dir: string) => readdir(studio(dir)).catch(() => [] as string[]);

async function state(): Promise<StudioState> {
  const [takes, videos] = await Promise.all([
    // a take without its take.json is still being recorded
    list("takes").then((ids) => Promise.all(ids.filter((id) => ID.test(id)).map((id) => readJson<Take>(studio("takes", id, "take.json"))))),
    list("videos").then((files) =>
      Promise.all(
        files.filter((f) => f.endsWith(".json")).map(async (f) => {
          const v = await readJson<Video>(studio("videos", f));
          const file = v && (await stat(studio("videos", `${v.id}.mp4`)).catch(() => null));
          return v && file ? { ...v, size: file.size } : null;
        }),
      ),
    ),
  ]);
  const newest = <T extends { at: number }>(all: (T | null)[]) => all.filter((x) => x !== null).sort((a, b) => b.at - a.at);
  return { job: now().job, takes: newest(takes), videos: newest(videos) };
}

function start(script: "record.mjs" | "export.mjs", ask: object, job: Pick<Job, "kind" | "game" | "moment" | "take" | "of">, origin: string) {
  const s = now();
  const mine: Job = { ...job, id: Date.now(), state: "running", started: Date.now(), n: 1, tries: 1, done: 0, made: [] };
  const child = spawn(process.execPath, ["--no-warnings", studio(script), JSON.stringify(ask)], {
    cwd: studio(),
    // STUDIO: it stops when it hears "stop", or when this server goes away
    env: { ...process.env, NODE_OPTIONS: "", BASE: origin, STUDIO: "1" },
    windowsHide: true,
  });
  s.job = mine;
  s.child = child;
  let rest = "", errors = "", why = "";
  child.stdout.on("data", (d: Buffer) => {
    const lines = (rest + d).split("\n");
    rest = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("{")) continue;
      let m: { step: string; n?: number; tries?: number; done?: number; id?: string; why?: string };
      try {
        m = JSON.parse(line);
      } catch {
        continue;
      }
      if (m.step === "take") Object.assign(mine, { n: m.n, tries: m.tries });
      else if (m.step === "again") why = m.why ?? "";
      else if (m.step === "video") mine.done = m.done ?? 0;
      else if (m.step === "done" && m.id) mine.made.push(m.id);
    }
  });
  child.stderr.on("data", (d: Buffer) => (errors = (errors + d).slice(-2000)));
  child.stdin.on("error", () => {});
  const end = (code: number | null) => {
    if (s.child === child) s.child = null;
    if (mine.state !== "running") return;
    if (code === 0 && mine.made.length) mine.state = "done";
    else {
      mine.state = "failed";
      const said = /(?:Error: )(.+)/.exec(errors)?.[1];
      mine.error = said ? explain(said) : why ? `No good take: ${why}. Try again.` : "The recorder stopped without a result.";
    }
  };
  child.on("error", (e) => { errors += `Error: ${e.message}`; end(1); });
  child.on("close", end);
}

/** The usual things that are missing, in words that say what to do. */
function explain(error: string) {
  if (/Cannot find (package|module)/.test(error)) return "The recorder is not installed yet. Run once: npm install --prefix demo";
  if (/executable doesn't exist|Failed to launch/i.test(error)) return "Google Chrome was not found. Install it, or set CHROME to where it is.";
  if (/ffmpeg ENOENT/.test(error)) return "ffmpeg was not found. Install it, or set FFMPEG to where it is.";
  return error.slice(0, 300);
}

export async function GET(request: Request, { params }: Ctx) {
  const { path } = await params;
  if (!allowed(request)) return no(404, "Not found");
  if (path.length === 1 && path[0] === "state") return Response.json(await state(), { headers: { "Cache-Control": "no-store" } });

  const [kind, folder, a, b] = path;
  let file: string, name: string;
  if (kind === "file" && folder === "takes" && path.length === 4 && ID.test(a) && (b === "video.mp4" || b === "poster.jpg")) [file, name] = [studio("takes", a, b), `${a}.${b.split(".")[1]}`];
  else if (kind === "file" && folder === "videos" && path.length === 3 && /^[a-z0-9-]{1,80}\.(mp4|jpg)$/.test(a)) [file, name] = [studio("videos", a), a];
  else return no(404, "Not found");
  const info = await stat(file).catch(() => null);
  if (!info) return no(404, "Not found");

  const headers: Record<string, string> = {
    "Content-Type": TYPES[name.endsWith("mp4") ? "mp4" : "jpg"],
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
    ...(new URL(request.url).searchParams.has("download") && { "Content-Disposition": `attachment; filename="oolo-${name}"` }),
  };
  // a video element asks for parts of the file, to jump around in it
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  let from = 0, to = info.size - 1;
  if (range && (range[1] || range[2])) {
    from = range[1] ? Number(range[1]) : Math.max(0, info.size - Number(range[2]));
    to = range[1] && range[2] ? Math.min(Number(range[2]), to) : to;
    if (from > to) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${info.size}` } });
    headers["Content-Range"] = `bytes ${from}-${to}/${info.size}`;
  }
  headers["Content-Length"] = String(to - from + 1);
  const body = Readable.toWeb(createReadStream(file, { start: from, end: to })) as ReadableStream;
  return new Response(body, { status: headers["Content-Range"] ? 206 : 200, headers });
}

export async function POST(request: Request, { params }: Ctx) {
  const { path } = await params;
  if (!allowed(request)) return no(404, "Not found");
  const what = path.length === 1 ? path[0] : "", s = now(), origin = `http://${request.headers.get("host")}`;
  const ask = await request.json().catch(() => null);
  if (!ask || typeof ask !== "object") return no(400, "Bad request");

  if (what === "cancel") {
    const { child, job } = s;
    if (child && job?.state === "running") {
      job.state = "cancelled";
      child.stdin?.write("stop\n");
      setTimeout(() => child.exitCode === null && child.kill(), 6000);
      // the next job may start as soon as this one has let go of Chrome
      await new Promise((r) => (child.exitCode === null ? child.once("close", r) : r(0)));
    }
    return Response.json({ ok: true });
  }
  if (what === "delete") {
    const { kind, id } = ask as { kind: string; id: string };
    if (typeof id !== "string" || !ID.test(id)) return no(400, "Bad request");
    if (kind === "takes") await rm(studio("takes", id), { recursive: true, force: true });
    else if (kind === "videos") await Promise.all(["mp4", "jpg", "json"].map((e) => rm(studio("videos", `${id}.${e}`), { force: true })));
    else return no(400, "Bad request");
    return Response.json({ ok: true });
  }

  if (what !== "record" && what !== "export") return no(404, "Not found");
  if (s.child) return no(409, "Something is already being made. Wait for it, or cancel it.");
  if (what === "record") {
    const { game, moment, takes, finger } = ask as RecordAsk;
    if (!studioGame(game)?.moments.some((m) => m.id === moment)) return no(400, "Unknown game or moment");
    const of = Math.min(5, Math.max(1, Math.round(Number(takes)) || 3));
    start("record.mjs", { game, moment, takes: of, finger: finger !== false }, { kind: "record", game, moment, of }, origin);
  } else {
    const e = ask as ExportAsk;
    if (typeof e.take !== "string" || !ID.test(e.take)) return no(400, "Bad request");
    const take = await readJson<Take>(studio("takes", e.take, "take.json"));
    if (!take || !existsSync(studio("takes", e.take, "video.mp4"))) return no(404, "That take is gone");
    const from = Number(e.from), to = Number(e.to);
    if (!(from >= 0 && to > from && to <= take.duration + 0.1)) return no(400, "The clip does not fit in the take");
    const clean = {
      take: e.take, from, to, hookOn: !!e.hookOn, hook: String(e.hook ?? "").slice(0, HOOK_MAX), name: !!e.name, cta: !!e.cta,
      place: ["top", "middle", "low"].includes(e.place) ? e.place : "low", outro: Object.hasOwn(OUTROS, e.outro) ? e.outro : "none",
      title: GAMES.find((g) => g.slug === take.game)?.title ?? take.game,
    };
    start("export.mjs", clean, { kind: "export", game: take.game, moment: take.moment, take: e.take, of: 1 }, origin);
  }
  return Response.json({ ok: true });
}
