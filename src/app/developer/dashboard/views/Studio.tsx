"use client";

// The Studio: vertical gameplay videos, start to finish. Choose a game and a moment, an autopilot plays it three times,
// the best take is picked, and the words and the outro go on top when it is exported. The recorder is demo/studio.
import { type ReactNode, type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LIVE_GAMES } from "@/games/registry";
import { GameIcon, gameTitle } from "../meta";
import { type Job, type StudioState, type Take, type Video, studioDo, studioState, takeUrl, videoUrl } from "./studio/api";
import { CTA, type Extras, HOOK_MAX, OUTROS, type Outro, PIECES, type Piece, SIZE_MAX, SIZE_MIN, type Spot, cleanSpot, firstSpots } from "./studio/captions";
import { STUDIO_GAMES, STUDIO_NEXT, postText, studioGame } from "./studio/games";
import { bestPart, takeScore } from "./studio/highlight";
import { type Clip, Player, type PlayerHandle } from "./studio/Player";

const TAKES = 3;
const LENGTHS = [8, 12, 15];
const KEEP = "oolo.studio.v1";
const BUTTON = "rounded-lg px-3 py-1.5 text-[13px] font-medium ring-1 ring-(--d-line) hover:bg-(--d-hover) disabled:opacity-50";
const MAIN = "rounded-lg bg-(--d-accent) px-3.5 py-1.5 text-[13px] font-semibold text-white hover:brightness-110 disabled:opacity-50 dark:text-black";

/** What is remembered in this browser. */
interface Kept {
  length: number;
  finger: boolean;
  hookOn: boolean;
  name: boolean;
  cta: boolean;
  outro: Outro;
  post: boolean;
  /** Your own words, per game/moment. */
  hooks: Record<string, string>;
  /** Where you put each text and how big, per game/text. */
  spots: Record<string, Spot>;
}
const FIRST: Kept = { length: 12, finger: true, hookOn: true, name: true, cta: true, outro: "short", post: true, hooks: {}, spots: {} };

export function StudioView() {
  // undefined: not known yet; null: not on this computer
  const [data, setData] = useState<StudioState | null | undefined>(undefined);
  const [error, setError] = useState("");
  const [slug, setSlug] = useState(STUDIO_GAMES[0].slug);
  const [momentId, setMomentId] = useState(STUDIO_GAMES[0].moments[0].id);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [clips, setClips] = useState<Record<string, Clip>>({});
  const [kept, setKept] = useState<Kept>(FIRST);
  const player = useRef<PlayerHandle>(null);
  const keep = (part: Partial<Kept>) => {
    const next = { ...kept, ...part };
    setKept(next);
    localStorage.setItem(KEEP, JSON.stringify(next));
  };

  const load = useCallback(() => studioState().then((s) => { setData(s); return s; }, (e: Error) => { setError(e.message); return undefined; }), []);
  useEffect(() => {
    load().then((s) => {
      // open where the last work was
      const at = s?.job ?? s?.takes[0], m = at && studioGame(at.game)?.moments.find((x) => x.id === at.moment);
      if (at && m) { setSlug(at.game); setMomentId(m.id); }
    });
    try {
      const saved = JSON.parse(localStorage.getItem(KEEP) ?? "null");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read once on load, not during render
      if (saved) setKept({ ...FIRST, ...saved });
    } catch {}
  }, [load]);
  const running = data?.job?.state === "running";
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(load, 800);
    return () => clearInterval(timer);
  }, [running, load]);

  const game = studioGame(slug)!, moment = game.moments.find((m) => m.id === momentId) ?? game.moments[0], at = `${slug}/${moment.id}`;
  const takes = (data?.takes ?? []).filter((t) => t.game === slug && t.moment === moment.id);
  const best = takes.map((t) => ({ id: t.id, score: takeScore(t.marks, t.duration, kept.length) })).sort((a, b) => b.score - a.score)[0]?.id;

  if (data === null) return <NotHere />;
  if (!data) return error ? <p className="dash-card p-5 text-sm">{error}</p> : null;

  const take = takes.find((t) => t.id === picked[at]) ?? takes.find((t) => t.id === best);
  const clip = take && (clips[take.id] ?? bestPart(take.marks, take.duration, kept.length));
  const hook = kept.hooks[at] ?? moment.hook;
  const first = firstSpots(game.tag);
  const spots = Object.fromEntries(PIECES.map((p) => [p, cleanSpot(p, kept.spots[`${slug}/${p}`], first[p])])) as Record<Piece, Spot>;
  const moveTo = (p: Piece, to: Partial<Spot>) => keep({ spots: { ...kept.spots, [`${slug}/${p}`]: { ...spots[p], ...to } } });
  const reset = (p: Piece) => keep({ spots: Object.fromEntries(Object.entries(kept.spots).filter(([k]) => k !== `${slug}/${p}`)) });
  const sizes = { player, spots, moveTo, reset, changed: (p: Piece) => `${slug}/${p}` in kept.spots };
  const extras: Extras = { hookOn: kept.hookOn, hook, name: kept.name, cta: kept.cta, outro: kept.outro, spots };
  const { job } = data;

  const run = async (...ask: Parameters<typeof studioDo>) => {
    setError("");
    try {
      await studioDo(...ask);
    } catch (e) {
      setError((e as Error).message);
    }
    await load();
  };
  const choose = (s: string, m?: string) => {
    setSlug(s);
    setMomentId(m ?? studioGame(s)!.moments[0].id);
  };
  const remove = (kind: "takes" | "videos", id: string) => {
    if (window.confirm(kind === "takes" ? "Delete this take? Videos made from it stay." : "Delete this video?")) run("delete", { kind, id });
  };

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[210px_minmax(0,1fr)_300px]">
      <GameList slug={slug} choose={choose} takes={data.takes} />

      <div className="min-w-0 space-y-4">
        <section className="dash-card p-4">
          <h2 className="text-[15px] font-semibold">1. Pick a moment</h2>
          <div role="radiogroup" aria-label="Moment" className="mt-2.5 grid gap-1.5 sm:grid-cols-2">
            {game.moments.map((m) => (
              <button key={m.id} type="button" role="radio" aria-checked={m.id === moment.id} onClick={() => setMomentId(m.id)} className={`rounded-lg px-3 py-2 text-left ring-1 ${m.id === moment.id ? "bg-(--d-accent-wash) ring-(--d-accent)" : "ring-(--d-line) hover:bg-(--d-hover)"}`}>
                <span className="flex items-center gap-2 text-[13px] font-semibold">
                  {m.label}
                  {m.close && <Badge tone="warn">Close call</Badge>}
                </span>
                <span className="mt-0.5 block text-xs text-(--d-sub)">{m.what}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" className={MAIN} disabled={running} onClick={() => run("record", { game: slug, moment: moment.id, takes: TAKES, finger: kept.finger })}>
              Record {TAKES} takes
            </button>
            {game.finger && <Switch on={kept.finger} set={(finger) => keep({ finger })} label="Finger dot" title="Shows where the bot taps. It is part of the recording, so it needs new takes to change." />}
            {!job && <span className="text-xs text-(--d-faint)">About a minute per take.</span>}
          </div>
          {error && <p role="alert" className="mt-2.5 text-[13px] text-(--bad-text)">{error}</p>}
          {job && <Progress key={job.id} job={job} cancel={() => run("cancel")} />}
        </section>

        <section className="dash-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold">2. Choose a take</h2>
            <Choice
              label="Clip length"
              value={kept.length}
              options={LENGTHS.map((n) => [n, `${n} s`])}
              set={(length) => {
                keep({ length });
                setClips({});
              }}
            />
          </div>
          {takes.length === 0 && <p className="mt-2 text-[13px] text-(--d-sub)">No takes of “{moment.label}” yet. Record some above.</p>}
          {takes.length > 0 && (
            <div className="mt-3 flex flex-col gap-4 md:flex-row">
              <ul className="flex shrink-0 gap-2 overflow-x-auto p-0.5 md:max-h-[560px] md:w-[122px] md:flex-col md:overflow-y-auto">
                {takes.map((t) => (
                  <li key={t.id} className="relative w-[104px] shrink-0">
                    <button type="button" aria-pressed={t.id === take?.id} onClick={() => setPicked({ ...picked, [at]: t.id })} className={`block w-full overflow-hidden rounded-lg text-left ring-2 ${t.id === take?.id ? "ring-(--d-accent)" : "ring-(--d-line) hover:ring-(--d-faint)"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- a file of this computer's recorder */}
                      <img src={takeUrl(t.id, "poster.jpg")} alt="" className="h-[120px] w-full object-cover object-center" />
                      <span className="flex items-center justify-between px-1.5 py-1 text-[11px] text-(--d-sub)">
                        {t.duration.toFixed(0)} s<span title="Highlights">★ {t.marks.filter((m) => m.weight >= 2).length}</span>
                      </span>
                    </button>
                    {t.id === best && <span className="pointer-events-none absolute top-1 left-1"><Badge tone="good" solid>Best pick</Badge></span>}
                    <button type="button" onClick={() => remove("takes", t.id)} disabled={running} aria-label="Delete this take" title="Delete this take" className="absolute top-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-black/60 text-xs text-white hover:bg-black">×</button>
                  </li>
                ))}
              </ul>
              <div className="min-w-0 flex-1">
                {take && clip && <Player ref={player} moveTo={moveTo} key={take.id} take={take} clip={clip} setClip={(c) => setClips({ ...clips, [take.id]: c })} extras={extras} game={{ title: gameTitle(slug), sub: game.sub, icon: `/icons/${slug}.svg` }} />}
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="min-w-0 space-y-4 lg:col-start-2 xl:col-start-auto">
        <section className="dash-card space-y-3 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">3. Extras</h2>
            {kept.hookOn || kept.name || kept.cta ? (
              <button type="button" onClick={() => keep({ hookOn: false, name: false, cta: false })} className="text-xs font-medium text-(--d-accent) hover:underline">No text</button>
            ) : (
              <button type="button" onClick={() => keep({ hookOn: true, name: true, cta: true })} className="text-xs font-medium text-(--d-accent) hover:underline">All text</button>
            )}
          </div>
          <div>
            <Switch on={kept.hookOn} set={(hookOn) => keep({ hookOn })} label="Hook" />
            {kept.hookOn && (
              <input
                value={hook}
                maxLength={HOOK_MAX}
                onChange={(e) => keep({ hooks: { ...kept.hooks, [at]: e.target.value } })}
                aria-label="Hook text"
                placeholder="Words for the first two seconds"
                className="mt-1.5 w-full rounded-lg bg-(--d-hover) px-2.5 py-1.5 text-[13px] ring-1 ring-(--d-line)"
              />
            )}
            {kept.hookOn && <Size piece="hook" label="Hook size" {...sizes} />}
          </div>
          <div>
            <Switch on={kept.name} set={(name) => keep({ name })} label={`Game name: ${gameTitle(slug)}`} />
            {kept.name && <Size piece="name" label="Game name size" {...sizes} />}
          </div>
          <div>
            <Switch on={kept.cta} set={(cta) => keep({ cta })} label={CTA} />
            {kept.cta && <Size piece="cta" label="Play free size" {...sizes} />}
          </div>
          {(kept.hookOn || kept.name || kept.cta) && <p className="text-[11px] text-(--d-faint)">Drag a text on the video to move it. Position and size are remembered for each game.</p>}
          <Row label="Outro"><Choice label="Outro" value={kept.outro} options={(Object.keys(OUTROS) as Outro[]).map((o) => [o, OUTROS[o].label])} set={(outro) => keep({ outro })} /></Row>
          <button type="button" className={`${MAIN} w-full`} disabled={!take || !clip || running} onClick={() => take && clip && run("export", { take: take.id, ...clip, ...extras })}>
            Export video
          </button>
          <p className="text-[11px] text-(--d-faint)">1080 × 1920, 60 fps. Change anything here and export again; no new recording needed.</p>
        </section>

        <Videos videos={data.videos.filter((v) => v.game === slug)} fresh={job?.kind === "export" && job.state === "done" ? job.made[0] : undefined} remove={(id) => remove("videos", id)} busy={running} />

        <section className="dash-card p-4">
          <Switch on={kept.post} set={(post) => keep({ post })} label="Suggest a caption for the post" />
          {kept.post && <Post key={at} text={postText(game, gameTitle(slug), hook)} />}
        </section>
      </div>
    </div>
  );
}

function GameList({ slug, choose, takes }: { slug: string; choose: (slug: string) => void; takes: Take[] }) {
  const [all, setAll] = useState(false);
  const others = useMemo(() => {
    const next = (s: string) => (STUDIO_NEXT.includes(s) ? 0 : 1);
    return LIVE_GAMES.filter((g) => !studioGame(g.slug)).sort((a, b) => next(a.slug) - next(b.slug) || a.title.localeCompare(b.title));
  }, []);
  return (
    <section className="dash-card p-2" aria-label="Games">
      <ul className="grid grid-cols-2 gap-0.5 sm:grid-cols-3 lg:grid-cols-1">
        {STUDIO_GAMES.map((g) => {
          const n = takes.filter((t) => t.game === g.slug).length;
          return (
            <li key={g.slug}>
              <button type="button" aria-pressed={g.slug === slug} onClick={() => choose(g.slug)} title={n ? `${n} takes recorded` : undefined} className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left ${g.slug === slug ? "bg-(--d-accent-wash) text-(--d-accent)" : "hover:bg-(--d-hover)"}`}>
                <GameIcon slug={g.slug} size={24} />
                <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{gameTitle(g.slug)}</span>
                <Badge tone="good">Ready</Badge>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-1 w-full rounded-lg px-2 py-1.5 text-left text-xs font-medium text-(--d-sub) hover:bg-(--d-hover)">
        {all ? "Hide" : "Show"} {others.length} other games
      </button>
      {all && (
        <ul className="max-h-[420px] overflow-y-auto">
          {others.map((g) => (
            <li key={g.slug} className="flex items-center gap-2 px-2 py-1 opacity-70">
              <GameIcon slug={g.slug} size={20} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium">{g.title}</span>
                <span className="block truncate text-[11px] text-(--d-faint)">{STUDIO_NEXT.includes(g.slug) ? "Next in line" : "Needs a vertical autopilot"}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Progress({ job, cancel }: { job: Job; cancel: () => void }) {
  const [stopping, setStopping] = useState(false);
  const recording = job.kind === "record", name = `${gameTitle(job.game)}, ${studioGame(job.game)?.moments.find((m) => m.id === job.moment)?.label ?? job.moment}`;
  if (job.state === "failed") return <p role="alert" className="mt-2.5 text-[13px] text-(--bad-text)">{job.error}</p>;
  if (job.state === "cancelled") return <p className="mt-2.5 text-[13px] text-(--d-sub)">Cancelled.{job.made.length > 0 && ` ${job.made.length} finished ${job.made.length === 1 ? "take is" : "takes are"} kept.`}</p>;
  if (job.state === "done") {
    if (!recording) return <p role="status" className="mt-2.5 text-[13px] text-(--good-text)">Video ready: {name}.</p>;
    return <p role="status" className="mt-2.5 text-[13px] text-(--good-text)">{job.made.length} new {job.made.length === 1 ? "take" : "takes"} of {name}.{job.made.length < job.of && " The others did not turn out well enough; record again for more."}</p>;
  }
  const part = recording ? job.made.length / job.of : job.done;
  return (
    <div className="mt-3 flex items-center gap-3" role="status">
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs text-(--d-sub)">
          {recording ? `Take ${job.n} of ${job.of}: ${name}` : `Exporting: ${name}`}
          {recording && job.tries > 1 && ` (try ${job.tries}, the last one was not good enough)`}
        </p>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-(--d-hover) ring-1 ring-(--d-line)">
          <div className="h-full rounded-full bg-(--d-accent) transition-[width] duration-500" style={{ width: `${Math.max(4, part * 100)}%` }} />
        </div>
      </div>
      <button type="button" className={BUTTON} disabled={stopping} onClick={() => { setStopping(true); cancel(); }}>{stopping ? "Stopping" : "Cancel"}</button>
    </div>
  );
}

function Videos({ videos, fresh, remove, busy }: { videos: Video[]; fresh?: string; remove: (id: string) => void; busy: boolean }) {
  if (!videos.length) return null;
  return (
    <section className="dash-card p-4">
      <h2 className="text-[15px] font-semibold">Finished videos</h2>
      <ul className="mt-2 max-h-[340px] space-y-1.5 overflow-y-auto">
        {videos.map((v) => (
          <li key={v.id} className={`flex items-center gap-2.5 rounded-lg p-1.5 ${v.id === fresh ? "bg-(--d-accent-wash)" : ""}`}>
            <a href={videoUrl(v.id, "mp4")} target="_blank" rel="noreferrer" title="Watch" className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element -- a file of this computer's recorder */}
              <img src={videoUrl(v.id, "jpg")} alt="Watch" className="h-14 w-8 rounded object-cover" />
            </a>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">{studioGame(v.game)?.moments.find((m) => m.id === v.moment)?.label ?? v.moment}</p>
              <p className="text-[11px] text-(--d-faint)">{v.duration} s, {(v.size / 1e6).toFixed(1)} MB</p>
              <p className="mt-0.5 flex gap-3 text-xs font-medium">
                <a href={videoUrl(v.id, "mp4", true)} className="text-(--d-accent) hover:underline">Download</a>
                <button type="button" disabled={busy} onClick={() => remove(v.id)} className="text-(--d-sub) hover:underline disabled:opacity-50">Delete</button>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Post({ text }: { text: string }) {
  const [mine, setMine] = useState<string | null>(null), [copied, setCopied] = useState(false);
  const words = mine ?? text;
  return (
    <>
      <textarea value={words} onChange={(e) => setMine(e.target.value)} rows={7} aria-label="Caption for the post" className="mt-2 w-full resize-y rounded-lg bg-(--d-hover) px-2.5 py-2 text-[13px] leading-snug ring-1 ring-(--d-line)" />
      <button
        type="button"
        className={`${BUTTON} mt-1.5`}
        onClick={() => navigator.clipboard.writeText(words).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }, () => {})}
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </>
  );
}

/** Recording needs Chrome, ffmpeg and the files of the project, which the live site does not have. */
function NotHere() {
  return (
    <div className="dash-card mx-auto mt-6 max-w-lg p-6">
      <h2 className="text-[15px] font-semibold">The Studio works on your own computer</h2>
      <p className="mt-1.5 text-sm text-(--d-sub)">It plays the games in Chrome and records them, so it needs the project&apos;s files. In the project folder, run:</p>
      <pre className="mt-3 rounded-lg bg-(--d-hover) px-3 py-2 text-[13px] ring-1 ring-(--d-line)">npm run dev</pre>
      <p className="mt-3 text-sm text-(--d-sub)">Then open <b>localhost:3000/developer#studio</b>.</p>
    </div>
  );
}

function Badge({ tone, solid, children }: { tone: "good" | "warn"; solid?: boolean; children: ReactNode }) {
  const color = tone === "good" ? "var(--good-text)" : "var(--c-2)";
  return (
    <span className="shrink-0 rounded px-1 py-px text-[10px] leading-4 font-semibold whitespace-nowrap" style={solid ? { background: "#006c10", color: "#fff" } : { color, background: `color-mix(in srgb, ${color} 12%, transparent)` }}>
      {children}
    </span>
  );
}

/** A text's size, and a way back once it was moved or resized. The video stops where the text shows. */
function Size({ piece, label, player, spots, moveTo, reset, changed }: { piece: Piece; label: string; player: RefObject<PlayerHandle | null>; spots: Record<Piece, Spot>; moveTo: (p: Piece, to: Partial<Spot>) => void; reset: (p: Piece) => void; changed: (p: Piece) => boolean }) {
  const { size } = spots[piece];
  return (
    <div className="mt-1.5 flex items-center gap-2 text-xs text-(--d-sub)">
      Size
      <input
        type="range"
        aria-label={label}
        min={SIZE_MIN}
        max={SIZE_MAX[piece]}
        step={0.05}
        value={size}
        onChange={(e) => { player.current?.show(piece); moveTo(piece, { size: Number(e.target.value) }); }}
        className="h-4 min-w-0 flex-1 accent-(--d-accent)"
      />
      <span className="w-9 text-right tabular-nums">{Math.round(size * 100)}%</span>
      <button type="button" disabled={!changed(piece)} onClick={() => { player.current?.show(piece); reset(piece); }} className="font-medium text-(--d-accent) hover:underline disabled:invisible">Reset</button>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[13px] font-medium">{label}</span>
      {children}
    </div>
  );
}

function Switch({ on, set, label, title }: { on: boolean; set: (on: boolean) => void; label: string; title?: string }) {
  return (
    <label title={title} className="flex cursor-pointer items-center gap-2 text-[13px] font-medium">
      <input type="checkbox" role="switch" checked={on} onChange={(e) => set(e.target.checked)} className="peer sr-only" />
      <span aria-hidden className="relative h-[18px] w-8 shrink-0 rounded-full bg-(--d-axis) transition peer-checked:bg-(--d-accent) peer-focus-visible:ring-2 peer-focus-visible:ring-(--d-ink) after:absolute after:top-0.5 after:left-0.5 after:h-3.5 after:w-3.5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-3.5" />
      <span className="min-w-0 truncate">{label}</span>
    </label>
  );
}

function Choice<T extends string | number>({ label, value, options, set }: { label: string; value: T; options: [T, string][]; set: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-lg bg-(--d-hover) p-0.5 ring-1 ring-(--d-line)">
      {options.map(([v, text]) => (
        <button key={v} type="button" role="radio" aria-checked={v === value} onClick={() => set(v)} className={`rounded-md px-2.5 py-1 text-xs font-medium ${v === value ? "bg-(--d-card) shadow-sm ring-1 ring-(--d-line)" : "text-(--d-sub) hover:text-(--d-ink)"}`}>
          {text}
        </button>
      ))}
    </div>
  );
}
