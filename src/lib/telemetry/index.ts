/**
 * Play telemetry: what players do in every game, sent in small batches to the backend (`POST /api/events`) and,
 * for the main events, to PostHog/GA through `track()`. Plan: docs/player-data-plan.md, sections 3 and 4.
 *
 * Games only say what happened: `levelStart`, `levelWin`, `levelFail`, `hintUsed`, `scoreEnd`. This module works
 * out the rest: attempts, restarts (a level started again after the player did something), quits (left an
 * unsolved level), active time, replays and retries. The standalone games in public/ report through
 * `GS.level / GS.win / GS.fail` in public/shared/gshell.js, which posts to `bridgeMessage` here.
 *
 * Nothing here may throw into a game: every entry point is wrapped.
 */
import { track } from "@/lib/analytics";
import { isLocalTesting } from "@/lib/testing";
import { savedStars } from "@/lib/resume";
import { recordEvent } from "@/lib/player/profile";
import { pageIsStale } from "@/lib/player/save-owner";
import { GAMES } from "@/games/registry";

const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
const ANON_KEY = "oolo.anon.v1";
const SESSION_KEY = "oolo.session.v1";
const SESSION_GAP = 30 * 60 * 1000;
/** Input this recent makes the player "active". */
const ACTIVE_WINDOW = 60 * 1000;
const HEARTBEAT = 30 * 1000;
const FLUSH_EVERY = 10 * 1000;
const MAX_BATCH = 50;

type Outcome = "level_win" | "level_fail" | "level_restart" | "level_quit" | "score_end";
interface Event {
  type: Outcome | "game_open" | "heartbeat";
  ts: number;
  game?: string;
  level?: number;
  attemptId?: string;
  activeMs?: number;
  ms?: number;
  moves?: number;
  stars?: number;
  hints?: number;
  retries?: number;
  replay?: boolean;
  reason?: string;
  score?: number;
  from?: string;
}

interface Attempt {
  id: string;
  game: string;
  level: number;
  /** Time the tab was visible since the start: the solve time when the game does not measure its own. */
  visibleMs: number;
  activeMs: number;
  inputs: number;
  hints: number;
  replay: boolean;
  /** Opened by the tracker after a fail: the player has not started it themselves yet. */
  afterFail?: boolean;
}

/** Fired on window for everything that is recorded and for every start of a level or run, on local and test pages too. */
export const PLAY_EVENT = "oolo:play";
export type PlayDetail = Pick<Event, "game" | "activeMs"> & { type: Event["type"] | "level_start" };
const tell = (detail: PlayDetail) => dispatchEvent(new CustomEvent<PlayDetail>(PLAY_EVENT, { detail }));

const randomId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

const safe =
  <A extends unknown[]>(fn: (...args: A) => void) =>
  (...args: A) => {
    try {
      fn(...args);
    } catch {
      /* telemetry must never break a game */
    }
  };

const queue: Event[] = [];
let attempt: Attempt | null = null;
/** Failed or restarted tries of a level in this page visit, until it is won. Key "game:level". */
const retries = new Map<string, number>();
let lastInput = 0;
let lastTick = 0;
let heartbeatMs = 0;
let heartbeatGame: string | undefined;
let started = false;
/** A bot is playing and the player only watches: nothing counts as play until they start a run or go to the menu. */
let watching = false;

function identity(): { anonId: string; since: number } {
  try {
    const saved = JSON.parse(localStorage.getItem(ANON_KEY) || "null");
    if (saved && typeof saved.id === "string" && typeof saved.since === "number") return { anonId: saved.id, since: saved.since };
    const fresh = { id: randomId(), since: Date.now() };
    localStorage.setItem(ANON_KEY, JSON.stringify(fresh));
    return { anonId: fresh.id, since: fresh.since };
  } catch {
    return { anonId: "no-storage-anon", since: Date.now() };
  }
}

/** The browser id sent with every batch. Also passed to the backend on sign-in, to link earlier play. */
export function anonId(): string {
  return identity().anonId;
}

function sessionId(): string {
  const now = Date.now();
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    const id = saved && typeof saved.id === "string" && now - saved.last < SESSION_GAP ? saved.id : randomId();
    localStorage.setItem(SESSION_KEY, JSON.stringify({ id, last: now }));
    return id;
  } catch {
    return "no-storage-session";
  }
}


function push(event: Omit<Event, "ts">) {
  queue.push({ ...event, ts: Date.now() });
  // The player's own profile (this browser) is built from the same events, also on local and test pages.
  try {
    recordEvent(event);
  } catch {
    /* the profile must never break a game */
  }
  tell({ type: event.type, game: event.game, activeMs: event.activeMs });
  if (queue.length >= MAX_BATCH) flush();
}

/** Sends what is queued. Uses sendBeacon, so it also works while the page is closing. */
export function flush() {
  if (!queue.length) return;
  const events = queue.splice(0, MAX_BATCH);
  if (!API) return; // no backend configured (e.g. production before the API is deployed)
  // Localhost, the local network and dev servers are testing: nothing leaves the browser. Developer mode (all levels
  // unlocked) on the live site is still recorded, so playing to check the dashboard shows up on it.
  if (isLocalTesting()) return;
  // Another account signed in since this page loaded: this play is not theirs.
  if (pageIsStale()) return;
  const body = JSON.stringify({ ...identity(), sessionId: sessionId(), events });
  const url = `${API}/api/events`;
  try {
    if (navigator.sendBeacon?.(url, new Blob([body], { type: "text/plain" }))) return;
  } catch {
    /* fall through */
  }
  fetch(url, { method: "POST", body, keepalive: true, credentials: "include", headers: { "Content-Type": "text/plain" } }).catch(() => {});
}

function attemptFields(a: Attempt) {
  return { game: a.game, level: a.level, attemptId: a.id, activeMs: Math.round(a.activeMs), hints: a.hints, replay: a.replay };
}

const keyOf = (game: string, level: number) => `${game}:${level}`;

/** Ends the open attempt without a win. Attempts the player never touched leave no trace. */
function closeAttempt(type: "level_restart" | "level_quit", reason?: string) {
  const a = attempt;
  attempt = null;
  if (!a || a.inputs === 0) return;
  if (type === "level_restart") retries.set(keyOf(a.game, a.level), (retries.get(keyOf(a.game, a.level)) ?? 0) + 1);
  push({ type, ...attemptFields(a), reason });
  if (type === "level_restart") track("level_restarted", { game: a.game, level: a.level });
}

function openAttempt(game: string, level: number) {
  attempt = { id: randomId(), game, level, visibleMs: 0, activeMs: 0, inputs: 0, hints: 0, replay: level > 0 && savedStars(game, level) > 0 };
}

/** A level (or, for endless games, a run: level 0) begins. Call it again on restart. */
export const levelStart = safe((game: string, level: number) => {
  watching = false;
  const a = attempt;
  if (a && a.game === game && a.level === level) {
    if (a.inputs === 0) return; // a reload of the same level before any play: still the same attempt
    closeAttempt("level_restart");
  } else if (a) {
    closeAttempt("level_quit", a.game === game ? "switch_level" : "switch_game");
  }
  openAttempt(game, level);
  tell({ type: "level_start", game });
  track(level > 0 ? "level_started" : "game_started", level > 0 ? { game, level } : { game });
});

/** The level is solved. `ms` / `moves` are the game's own measures when it has them. */
export const levelWin = safe((game: string, level: number, result: { stars: number; ms?: number; moves?: number }) => {
  let a = attempt;
  // A win with no matching start (should not happen): record it, but never as a first clear.
  if (!a || a.game !== game || a.level !== level) {
    openAttempt(game, level);
    a = attempt!;
    a.replay = true;
  }
  const key = keyOf(game, level);
  push({
    type: "level_win",
    ...attemptFields(a),
    stars: result.stars,
    ms: Math.round(result.ms ?? a.visibleMs),
    moves: result.moves,
    retries: retries.get(key) ?? 0,
  });
  retries.delete(key);
  attempt = null;
  track("level_won", { game, level, stars: result.stars, seconds: Math.round((result.ms ?? a.visibleMs) / 1000) });
});

/** The game ended the try (time up, out of moves, ...). A new attempt at the same level starts at once. */
export const levelFail = safe((game: string, level: number, reason: string = "fail") => {
  const a = attempt && attempt.game === game && attempt.level === level ? attempt : null;
  if (a) push({ type: "level_fail", ...attemptFields(a), reason: reason.slice(0, 20) });
  const key = keyOf(game, level);
  retries.set(key, (retries.get(key) ?? 0) + 1);
  track("level_failed", { game, level, reason });
  openAttempt(game, level);
  attempt!.afterFail = true;
  // The fresh attempt continues the same play: let a following levelStart count as a restart only after new input.
});

export const hintUsed = safe((game: string, level: number) => {
  if (attempt && attempt.game === game) attempt.hints++;
  track("hint_used", { game, level });
});

export const boosterUsed = safe((game: string, kind: string) => {
  if (attempt && attempt.game === game) attempt.hints++;
  track("booster_used", { game, kind });
});

/** An endless run is over (Stardrop, or a standalone game's GS.score). */
export const scoreEnd = safe((game: string, score: number, extra: Record<string, unknown> = {}) => {
  const a = attempt && attempt.game === game ? attempt : null;
  push({ type: "score_end", game, level: 0, attemptId: a?.id, activeMs: Math.round(a?.activeMs ?? 0), hints: a?.hints ?? 0, score });
  attempt = null;
  track("game_over", { game, score, ...extra });
});

export const gameOpen = safe((game: string, from: string) => {
  push({ type: "game_open", game, from });
});

/** The player left the game page (or the site): an unsolved attempt counts as a quit. */
export const leave = safe((reason: "leave" | "exit") => {
  watching = false;
  if (attempt) closeAttempt("level_quit", reason);
});

/** The player starts or stops watching a bot play (GS.watch). A run of their own that was still open ends here. */
export const watchOnly = safe((on: boolean) => {
  if (on && attempt) {
    if (attempt.afterFail) attempt = null;
    else closeAttempt("level_quit", "watch");
  }
  watching = on;
});

/** Any input: pointer, key, or an activity ping from a game frame. */
export function noteActivity() {
  if (watching) return;
  lastInput = Date.now();
  if (attempt) attempt.inputs++;
}

function tick() {
  const now = Date.now();
  const dt = Math.min(now - lastTick, 5000); // a sleeping laptop does not count
  lastTick = now;
  if (watching || document.visibilityState !== "visible") return;
  if (attempt) attempt.visibleMs += dt;
  if (now - lastInput > ACTIVE_WINDOW) return;
  if (attempt) attempt.activeMs += dt;
  heartbeatMs += dt;
  heartbeatGame = attempt?.game;
}

function heartbeat() {
  if (heartbeatMs < 1000) return;
  push({ type: "heartbeat", activeMs: Math.round(heartbeatMs), game: heartbeatGame });
  heartbeatMs = 0;
}

/** The game being played on screen, from the URL (/game/<slug>/play), or null on every other page. */
const pageGame = () => location.pathname.match(/^\/game\/([a-z0-9-]+)\/play/)?.[1] ?? null;

/**
 * Messages from the standalone games (gshell.js). Only frames from this site are listened to, and only the game on
 * screen: a game is closed when its page is left (GameFrame), and what it still posts then is not play.
 */
function bridgeMessage(e: MessageEvent) {
  if (e.origin !== location.origin) return;
  const d = e.data;
  if (!d || d.oolo !== "t" || typeof d.game !== "string" || !/^[a-z0-9-]{2,40}$/.test(d.game)) return;
  if (d.game !== pageGame()) return;
  // Games without levels (endless runs) are always level 0, whatever mode number the game reports.
  const endless = !GAMES.find((g) => g.slug === d.game)?.levels;
  const level = endless ? 0 : Number.isInteger(d.level) && d.level >= 0 && d.level <= 1000 ? (d.level as number) : null;
  const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : undefined);
  if (d.type === "act") noteActivity();
  else if (d.type === "watch") watchOnly(d.on === true);
  else if (level === null) return;
  else if (d.type === "level") levelStart(d.game, level);
  else if (d.type === "win") levelWin(d.game, level, { stars: num(d.stars) ?? 0, ms: num(d.ms), moves: num(d.moves) });
  else if (d.type === "fail") levelFail(d.game, level, typeof d.reason === "string" ? d.reason : "fail");
  else if (d.type === "hint") hintUsed(d.game, level);
  else if (d.type === "score") {
    if (endless) scoreEnd(d.game, num(d.score) ?? 0);
    else safe(recordEvent)({ type: "score_end", game: d.game, score: num(d.score) }); // not an attempt at a level
  } else if (d.type === "done") safe(recordEvent)({ type: "run_end", game: d.game });
}

/**
 * Asks the game frames on the page to report their current level again, for frames that loaded before the tracker
 * started.
 */
const announceFrames = safe(() => {
  for (const frame of document.querySelectorAll("iframe")) {
    try {
      frame.contentWindow?.postMessage({ oolo: "t-ready" }, location.origin);
    } catch {
      /* not ours */
    }
  }
});

/** Starts listening. Called once, from the root layout. */
export function startTelemetry() {
  if (started || typeof window === "undefined") return;
  started = true;
  lastTick = Date.now();
  for (const type of ["pointerdown", "keydown", "wheel"]) addEventListener(type, noteActivity, { capture: true, passive: true });
  addEventListener("message", bridgeMessage);
  // Game frames that loaded before this listener existed re-announce their level.
  announceFrames();
  setInterval(tick, 1000);
  setInterval(heartbeat, HEARTBEAT);
  setInterval(flush, FLUSH_EVERY);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      heartbeat();
      flush();
    }
  });
  addEventListener("pagehide", () => {
    leave("exit");
    heartbeat();
    flush();
  });
}
