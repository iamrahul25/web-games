"use client";

/**
 * The player's profile, kept in this browser: every level cleared (best stars, time and moves), days played,
 * play counters and badges. It works without an account; when the player signs in it is merged into the account
 * (backend/src/lib/profile.js uses the same format and merge rules) and comes back combined from every device.
 *
 * It is filled from play telemetry (recordEvent, called for every event the tracker queues) and, once per page
 * load, from the progress the games themselves saved, so play from before this existed still counts.
 */
import { GAMES, LIVE_GAMES } from "@/games/registry";
import { readEndlessBest, readGameStars, saveKeys, writeGameStars, writeStardropBest } from "./game-saves";
import { pageIsStale, swapSaves, writeSave } from "./save-owner";
import { evaluateBadges } from "./badges";
import { mergeSave, readGameSync, sameSave, syncSlug, writeGameSync, type GameSave } from "./game-save";

/** [stars, best ms, best moves, first clear time]; 0 means unknown. */
export type LevelRec = [number, number, number, number];
export interface GameRec {
  l?: Record<string, LevelRec>;
  best?: number;
  /**
   * Days (UTC, as the leaderboards count them) with a finished run, or with a win on a level that was cleared before: the best
   * score of that day, 0 when there was none. Each is worth RUN_POINTS.
   */
  d?: Record<string, number>;
  /** Last played (ms). */
  p?: number;
  /** The game's own progress: coins, what was bought (./game-save.ts). */
  s?: GameSave;
}
export const COUNTERS = ["wins", "fails", "quits", "restarts", "hints", "ms", "runs", "comebacks", "hintFree", "night", "early"] as const;
export type Counters = Record<(typeof COUNTERS)[number], number>;

export interface Profile {
  v: 1;
  since: number;
  games: Record<string, GameRec>;
  /** Levels finished per day, in this device's time zone. */
  days: Record<string, number>;
  /** Counters per device (browser id), so combining devices never counts the same play twice. */
  dev: Record<string, Counters>;
  badges: Record<string, number>;
  /** The account this browser's profile belongs to (null: not signed in yet). Never sent to the server. */
  owner?: string | null;
}

const KEY = "oolo.player.v1";
const ANON_KEY = "oolo.anon.v1";
export const BADGE_EVENT = "oolo:badge";

const empty = (): Profile => ({ v: 1, since: Date.now(), games: {}, days: {}, dev: {}, badges: {}, owner: null });
const zeroCounters = (): Counters => Object.fromEntries(COUNTERS.map((c) => [c, 0])) as Counters;

export const localDay = (t: number = Date.now()) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export function addDays(day: string, n: number) {
  const [y, m, d] = day.split("-").map(Number);
  return localDay(new Date(y, m - 1, d + n).getTime());
}

/** The day the leaderboards file `t` under. */
const utcDay = (t: number) => new Date(t).toISOString().slice(0, 10);

/** A run that counts: once a day for the points, and with its score for the boards of a day, week or month. */
function addRun(game: GameRec, score: number, at: number) {
  const day = utcDay(at);
  game.d = { ...game.d, [day]: Math.max(game.d?.[day] ?? 0, Math.round(score)) };
}

/** This browser's id: the one play telemetry uses (created here in the same format when it does not exist yet). */
function deviceId(): string {
  try {
    const saved = JSON.parse(localStorage.getItem(ANON_KEY) || "null");
    if (saved && typeof saved.id === "string") return saved.id;
    const id = crypto.randomUUID();
    localStorage.setItem(ANON_KEY, JSON.stringify({ id, since: Date.now() }));
    return id;
  } catch {
    return "this-device";
  }
}

// ---- Store ------------------------------------------------------------------------------------------------------

let current: Profile | null = null;
const listeners = new Set<() => void>();

function read(): Profile {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "null");
    if (p && p.v === 1 && typeof p.games === "object") {
      return { ...empty(), ...p, games: p.games ?? {}, days: p.days ?? {}, dev: p.dev ?? {}, badges: p.badges ?? {} };
    }
  } catch {
    /* fresh */
  }
  return empty();
}

/** When storage is full or unavailable the profile still works for this visit. */
const persist = (p: Profile) => writeSave(KEY, JSON.stringify(p));

function emit() {
  for (const fn of listeners) fn();
}

/** Picks up stars the games saved themselves (older play, or play this tracker missed). */
function absorbGameSaves(p: Profile): boolean {
  let changed = false;
  for (const g of LIVE_GAMES) {
    if (g.levels) {
      for (const [level, stars] of Object.entries(readGameStars(g.slug))) {
        if (Number(level) > g.levels) continue;
        const game = (p.games[g.slug] ??= {});
        const levels = (game.l ??= {});
        const rec = levels[level];
        if (!rec) {
          levels[level] = [stars, 0, 0, 0];
          changed = true;
        } else if (rec[0] < stars) {
          rec[0] = stars;
          changed = true;
        }
      }
    }
    const best = readEndlessBest(g.slug);
    const gained = best > (p.games[g.slug]?.best ?? 0);
    if (gained) {
      (p.games[g.slug] ??= {}).best = best;
      changed = true;
    }
    // A record of a run that was never reported (the page was closed), or from before runs were kept by day.
    const run = p.games[g.slug];
    if (!g.levels && run?.best && run.p && (gained || !run.d)) {
      addRun(run, run.best, run.p);
      changed = true;
    }
    if (absorbGameSync(p, g.slug)) changed = true;
  }
  return changed;
}

/** Takes in what a game saved of its own progress (coins, purchases). True when the profile changed. */
function absorbGameSync(p: Profile, slug: string): boolean {
  const mine = readGameSync(slug);
  if (!mine) return false;
  const merged = mergeSave(p.games[slug]?.s, mine);
  if (!merged || sameSave(merged, p.games[slug]?.s)) return false;
  (p.games[slug] ??= {}).s = merged;
  return true;
}

/** A game open in this page (or another tab) saved its progress: it goes into the profile, and so to the account. */
let watching = false;
function watchGameSyncs() {
  if (watching) return;
  watching = true;
  addEventListener("storage", (e) => {
    const slug = syncSlug(e.key);
    if (!slug || pageIsStale()) return;
    const p = getProfile();
    if (absorbGameSync(p, slug)) commit(p);
  });
}

export function getProfile(): Profile {
  if (current) return current;
  if (typeof window === "undefined") return empty();
  const p = read();
  const absorbed = absorbGameSaves(p);
  // Badges earned by older play are granted quietly (no pop-up for things done long ago).
  const earned = evaluateBadges(p);
  if (absorbed || earned.length) persist(p);
  current = p;
  watchGameSyncs();
  return p;
}

export function subscribeProfile(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      current = null;
      fn();
    }
  };
  addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    removeEventListener("storage", onStorage);
  };
}

/** Saves a changed profile and tells every view. */
function commit(p: Profile) {
  current = { ...p };
  persist(current);
  emit();
}

// ---- Recording play ---------------------------------------------------------------------------------------------

export interface PlayEvent {
  /** The tracker's events, and "run_end": a whole run of a level game that cleared no level (GS.done). */
  type: string;
  game?: string;
  level?: number;
  stars?: number;
  ms?: number;
  moves?: number;
  hints?: number;
  retries?: number;
  score?: number;
  activeMs?: number;
}

const minKnown = (a: number, b: number) => (a && b ? Math.min(a, b) : a || b);

/** Called by the tracker for every event it queues. */
export function recordEvent(e: PlayEvent) {
  if (typeof window === "undefined" || pageIsStale()) return;
  const p = getProfile();
  const id = deviceId();
  const c = (p.dev[id] ??= zeroCounters());
  const now = Date.now();
  const game = e.game ? (p.games[e.game] ??= {}) : null;

  switch (e.type) {
    case "heartbeat":
      c.ms += e.activeMs ?? 0;
      break;
    case "level_win": {
      if (!game || !e.level) return;
      const levels = (game.l ??= {});
      const key = String(e.level);
      const prev = levels[key];
      const stars = Math.max(0, Math.min(3, e.stars ?? 0));
      levels[key] = prev
        ? [Math.max(prev[0], stars), minKnown(prev[1], e.ms ?? 0), minKnown(prev[2], e.moves ?? 0), prev[3] || now]
        : [stars, e.ms ?? 0, e.moves ?? 0, now];
      if (prev) addRun(game, 0, now);
      game.p = now;
      p.days[localDay(now)] = (p.days[localDay(now)] ?? 0) + 1;
      c.wins++;
      c.hints += e.hints ?? 0;
      if (!e.hints) c.hintFree++;
      if ((e.retries ?? 0) >= 5) c.comebacks++;
      const hour = new Date(now).getHours();
      if (hour < 4) c.night++;
      if (hour >= 5 && hour < 7) c.early++;
      break;
    }
    case "score_end":
    case "run_end":
      if (!game) return;
      if (e.score) game.best = Math.max(game.best ?? 0, e.score);
      if (e.score || e.type === "run_end") addRun(game, e.score ?? 0, now);
      game.p = now;
      p.days[localDay(now)] = (p.days[localDay(now)] ?? 0) + 1;
      c.runs++;
      break;
    case "level_fail":
    case "level_restart":
    case "level_quit":
      if (game) game.p = now;
      c[e.type === "level_fail" ? "fails" : e.type === "level_restart" ? "restarts" : "quits"]++;
      c.hints += e.hints ?? 0;
      break;
    default:
      return;
  }
  const earned = evaluateBadges(p, now);
  commit(p);
  for (const badge of earned) dispatchEvent(new CustomEvent(BADGE_EVENT, { detail: badge }));
}

// ---- Accounts ---------------------------------------------------------------------------------------------------

/** Same rules as the server's merge (backend/src/lib/profile.js). */
export function mergeProfiles(a: Profile, b: Profile): Profile {
  const out: Profile = { v: 1, since: minKnown(a.since, b.since), games: {}, days: { ...a.days }, dev: { ...a.dev }, badges: { ...a.badges }, owner: a.owner };
  for (const slug of new Set([...Object.keys(a.games), ...Object.keys(b.games)])) {
    const x = a.games[slug] ?? {};
    const y = b.games[slug] ?? {};
    const levels: Record<string, LevelRec> = { ...x.l };
    for (const [k, r] of Object.entries(y.l ?? {})) {
      const q = levels[k];
      levels[k] = q ? [Math.max(q[0], r[0]), minKnown(q[1], r[1]), minKnown(q[2], r[2]), minKnown(q[3], r[3])] : r;
    }
    const g: GameRec = {};
    if (Object.keys(levels).length) g.l = levels;
    if (x.best || y.best) g.best = Math.max(x.best ?? 0, y.best ?? 0);
    if (x.d || y.d) {
      g.d = { ...x.d };
      for (const [day, n] of Object.entries(y.d ?? {})) g.d[day] = Math.max(g.d[day] ?? 0, n);
    }
    if (x.p || y.p) g.p = Math.max(x.p ?? 0, y.p ?? 0);
    const s = mergeSave(x.s, y.s);
    if (s) g.s = s;
    out.games[slug] = g;
  }
  for (const [d, n] of Object.entries(b.days)) out.days[d] = Math.max(out.days[d] ?? 0, n);
  for (const [id, c] of Object.entries(b.dev)) {
    const mine = out.dev[id];
    out.dev[id] = mine ? (Object.fromEntries(COUNTERS.map((k) => [k, Math.max(mine[k] ?? 0, c[k] ?? 0)])) as Counters) : c;
  }
  for (const [id, at] of Object.entries(b.badges)) out.badges[id] = minKnown(out.badges[id] ?? 0, at);
  return out;
}

/** The profile as sent to the server. */
export function forUpload(p: Profile) {
  const { owner, ...rest } = p;
  void owner;
  return rest;
}

/** What the server keeps of a number (it rounds), so that a time like 5000.7 ms doesn't look new forever. */
const sameRec = (a: LevelRec, b?: LevelRec) => !!b && a.every((n, i) => Math.round(n) === Math.round(b[i]));
const changed = <T>(now: Record<string, T>, then: Record<string, T>, same: (a: T, b?: T) => boolean = (a, b) => a === b) =>
  Object.fromEntries(Object.entries(now).filter(([k, v]) => !same(v, then[k])));

/**
 * Only what `p` has that `base` doesn't: what is left to send to an account that is known to have `base`. Merging it
 * into `base` gives the same as merging all of `p`.
 */
export function changesSince(base: ReturnType<typeof forUpload>, p: Profile): ReturnType<typeof forUpload> {
  const games: Profile["games"] = {};
  for (const [slug, game] of Object.entries(p.games)) {
    const then = base.games[slug] ?? {};
    const g: GameRec = {};
    const l = changed(game.l ?? {}, then.l ?? {}, sameRec);
    if (Object.keys(l).length) g.l = l;
    if (game.best && game.best !== then.best) g.best = game.best;
    const d = changed(game.d ?? {}, then.d ?? {});
    if (Object.keys(d).length) g.d = d;
    if (game.p && game.p !== then.p) g.p = game.p;
    if (game.s && !sameSave(game.s, then.s)) g.s = game.s;
    if (Object.keys(g).length) games[slug] = g;
  }
  return {
    v: 1,
    since: p.since,
    games,
    days: changed(p.days, base.days),
    dev: changed(p.dev, base.dev, (a, b) => !!b && COUNTERS.every((c) => a[c] === b[c])),
    badges: changed(p.badges, base.badges),
  };
}

/**
 * Takes the account's profile (already merged with this browser's on the server) and puts its progress into the games.
 * It is merged with this browser's again, to keep a level finished while the request was on its way.
 */
export function adoptAccountProfile(server: Omit<Profile, "owner">, owner: string) {
  const p = mergeProfiles({ ...empty(), ...server, owner } as Profile, getProfile());
  p.owner = owner;
  evaluateBadges(p);
  for (const [slug, game] of Object.entries(p.games)) {
    if (game.l) writeGameStars(slug, Object.fromEntries(Object.entries(game.l).map(([k, r]) => [k, r[0]])));
    if (slug === "stardrop" && game.best) writeStardropBest(game.best);
    if (game.s) writeGameSync(slug, game.s);
  }
  commit(p);
}

/**
 * Another account signs in on this browser: the previous player's profile and game saves are put aside for them, and
 * this account continues with its own (or with nothing, the first time). The page must be reloaded after this.
 */
export function switchAccount(owner: string) {
  current = null;
  const previous = read().owner;
  if (!previous || previous === owner) return; // another tab already did it
  swapSaves(previous, owner, [KEY, ...saveKeys()]);
  if (read().owner === owner) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...empty(), owner }));
  } catch {
    /* no profile at all: the next page starts a new one */
  }
}

export function setOwner(owner: string | null) {
  const p = getProfile();
  if (p.owner === owner) return;
  commit({ ...p, owner });
}

// ---- Numbers for the profile page -------------------------------------------------------------------------------

/** Points: 50 for each cleared level plus 25 per star (the same rule the leaderboards use). */
export const levelPoints = (stars: number) => 50 + 25 * stars;
/** For a finished run, or another win on a cleared level: once a day in each game. */
export const RUN_POINTS = 50;

/** Points earned since `start` (00:00 UTC of some day), as the leaderboards count them. */
export function pointsSince(p: Profile, start: number) {
  const from = utcDay(start);
  let points = 0;
  for (const game of Object.values(p.games)) {
    for (const [stars, , , at] of Object.values(game.l ?? {})) if (at >= start) points += levelPoints(stars);
    points += RUN_POINTS * Object.keys(game.d ?? {}).filter((day) => day >= from).length;
  }
  return points;
}

/** Player level from points: each level needs 250 more points than the one before. */
export function playerLevel(points: number) {
  const level = Math.floor((Math.sqrt(1 + (8 * points) / 250) - 1) / 2) + 1;
  const floor = (250 * (level - 1) * level) / 2;
  const next = (250 * level * (level + 1)) / 2;
  return { level, into: points - floor, span: next - floor };
}

export function streaksOf(days: Record<string, number>, today = localDay()) {
  const list = Object.keys(days).filter((d) => days[d] > 0).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const day of list) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  const current = prev && prev >= addDays(today, -1) ? run : 0;
  return { current, best, playedToday: prev === today };
}

export interface GameStat {
  slug: string;
  title: string;
  accent: string;
  total: number;
  cleared: number;
  stars: number;
  threeStars: number;
  best: number;
  lastPlayed: number;
  /** First unsolved level (1-based). */
  next: number;
}

export interface Stats {
  clears: number;
  stars: number;
  threeStars: number;
  points: number;
  gamesPlayed: number;
  gamesTotal: number;
  completedGames: number;
  perfectGames: number;
  playMs: number;
  counters: Counters;
  streak: number;
  bestStreak: number;
  playedToday: boolean;
  games: GameStat[];
}

export function statsOf(p: Profile): Stats {
  const counters = zeroCounters();
  for (const c of Object.values(p.dev)) for (const k of COUNTERS) counters[k] += c[k] ?? 0;
  const games: GameStat[] = [];
  let clears = 0;
  let stars = 0;
  let threeStars = 0;
  let points = 0;
  let completedGames = 0;
  let perfectGames = 0;
  for (const g of LIVE_GAMES) {
    const rec = p.games[g.slug];
    const levels = Object.entries(rec?.l ?? {}).filter(([k]) => Number(k) <= (g.levels ?? 0));
    const gs: GameStat = {
      slug: g.slug,
      title: g.title,
      accent: g.accent,
      total: g.levels ?? 0,
      cleared: levels.length,
      stars: 0,
      threeStars: 0,
      best: rec?.best ?? 0,
      lastPlayed: rec?.p ?? 0,
      next: 1,
    };
    for (const [, r] of levels) {
      gs.stars += r[0];
      if (r[0] >= 3) gs.threeStars++;
      points += levelPoints(r[0]);
    }
    points += RUN_POINTS * Object.keys(rec?.d ?? {}).length;
    while (gs.next < gs.total && rec?.l?.[gs.next]) gs.next++;
    if (gs.total && gs.cleared >= gs.total) completedGames++;
    if (gs.total && gs.threeStars >= gs.total) perfectGames++;
    clears += gs.cleared;
    stars += gs.stars;
    threeStars += gs.threeStars;
    if (gs.cleared || gs.best || gs.lastPlayed) games.push(gs);
  }
  games.sort((a, b) => b.lastPlayed - a.lastPlayed || b.cleared - a.cleared);
  const s = streaksOf(p.days);
  return {
    clears,
    stars,
    threeStars,
    points,
    gamesPlayed: games.length,
    gamesTotal: LIVE_GAMES.length,
    completedGames,
    perfectGames,
    playMs: counters.ms,
    counters,
    streak: s.current,
    bestStreak: s.best,
    playedToday: s.playedToday,
    games,
  };
}

export const gameTitle = (slug: string) => GAMES.find((g) => g.slug === slug)?.title ?? slug;
