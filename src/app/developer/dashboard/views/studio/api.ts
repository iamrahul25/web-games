/**
 * What the Studio page and its server part (src/app/developer/studio/[...path]/route.ts) say to each other. That part only
 * exists while the site runs on a computer with `npm run dev`: recording needs Chrome, ffmpeg and demo/.
 */
import type { Extras } from "./captions";
import type { Mark } from "./highlight";

export interface Take {
  id: string;
  game: string;
  moment: string;
  at: number;
  duration: number;
  marks: Mark[];
  score: number;
}
export interface Video {
  id: string;
  take: string;
  game: string;
  moment: string;
  at: number;
  duration: number;
  size: number;
  extras: Extras;
}
export interface Job {
  id: number;
  kind: "record" | "export";
  game: string;
  moment: string;
  /** The take being exported. */
  take?: string;
  state: "running" | "done" | "failed" | "cancelled";
  started: number;
  /** Recording: which take of how many, and which try at it. */
  n: number;
  of: number;
  tries: number;
  /** Exporting: 0 to 1. */
  done: number;
  /** Takes or the video it made. */
  made: string[];
  error?: string;
}
export interface StudioState {
  job: Job | null;
  takes: Take[];
  videos: Video[];
}
export interface RecordAsk {
  game: string;
  moment: string;
  takes: number;
  finger: boolean;
}
export interface ExportAsk extends Extras {
  take: string;
  from: number;
  to: number;
}

const ROOT = "/developer/studio";
export const takeUrl = (id: string, file: "video.mp4" | "poster.jpg") => `${ROOT}/file/takes/${id}/${file}`;
export const videoUrl = (id: string, kind: "mp4" | "jpg", download = false) => `${ROOT}/file/videos/${id}.${kind}${download ? "?download" : ""}`;

/** null: the server part is not there (the live site). */
export async function studioState(): Promise<StudioState | null> {
  const r = await fetch(`${ROOT}/state`, { cache: "no-store" });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`The recorder answered with an error (${r.status})`);
  return r.json();
}

export async function studioDo(what: "record" | "export" | "cancel" | "delete", ask: RecordAsk | ExportAsk | { kind: "takes" | "videos"; id: string } | object = {}): Promise<void> {
  const r = await fetch(`${ROOT}/${what}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ask) });
  if (!r.ok) throw new Error((await r.json().catch(() => null))?.error ?? `That did not work (${r.status})`);
}
