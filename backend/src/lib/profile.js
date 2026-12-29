// A player's profile: the same JSON the site keeps in the browser (src/lib/player/profile.ts), stored per account.
// Every field merges without losing play from any device: best results keep the best, per-device counters keep each
// device's highest count, so syncing the same data twice never counts it twice.
//
//   games[slug].l[level] = [stars, bestMs, bestMoves, firstClearAt]   (0 = unknown)
//   games[slug].best     = best score (endless games)
//   games[slug].d[day]   = best score of a day (UTC) with a finished run or another win on a cleared level, 0 without a score
//   games[slug].p        = last played (ms)
//   games[slug].s        = the game's own progress: coins, what was bought (lib/game-save.js)
//   days[YYYY-MM-DD]     = levels finished that day, in the player's own time zone
//   dev[deviceId]        = counters from one browser: wins, fails, ms (active play) ...
//   badges[id]           = when it was earned
import { addDays, dayOf } from "./day.js";
import { BEST_MAX, BEST_MAX_OTHER, GAME_SLUGS, LEVELS } from "../games.js";
import { mergeSave, sanitizeSave } from "./game-save.js";

export const COUNTERS = ["wins", "fails", "quits", "restarts", "hints", "ms", "runs", "comebacks", "hintFree", "night", "early"];
const COUNTER_MAX = { ms: 1e10 };
const ID = /^[A-Za-z0-9_-]{8,64}$/;
const BADGE = /^[a-z0-9-]{2,32}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const EARLIEST = Date.UTC(2025, 0, 1);
const MAX_DAYS = 400;
const MAX_DEVICES = 20;
/** The day the site opened: no streak can be longer than the days since. */
const FIRST_DAY = "2026-12-06";

const bestMax = (slug) => BEST_MAX[slug] ?? BEST_MAX_OTHER;

/** Points for one cleared level: 50 for the clear, 25 per star. */
export const levelPoints = (stars) => 50 + 25 * stars;
/** For a finished run, or another win on a cleared level: once a day in each game. */
export const RUN_POINTS = 50;

const num = (value, max, min = 0) => (Number.isFinite(value) && value >= min && value <= max ? Math.round(value) : 0);
const time = (value, now) => (Number.isFinite(value) && value >= EARLIEST && value <= now + 86_400_000 ? Math.round(value) : 0);
const entries = (value) => (value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value) : []);

/** Keeps only what a real game could produce. Anything else is dropped quietly. */
export function sanitize(raw, now = Date.now()) {
  const out = { v: 1, since: 0, games: {}, days: {}, dev: {}, badges: {} };
  if (!raw || typeof raw !== "object") return out;
  out.since = time(raw.since, now);

  for (const [slug, game] of entries(raw.games)) {
    // Not `slug in LEVELS`: that is also true for names every object has, such as "constructor".
    if (!GAME_SLUGS.has(slug) || !game || typeof game !== "object") continue;
    const g = {};
    const levels = {};
    for (const [key, rec] of entries(game.l)) {
      const level = Number(key);
      if (!Number.isInteger(level) || level < 1 || level > LEVELS[slug] || !Array.isArray(rec)) continue;
      levels[level] = [num(rec[0], 3), num(rec[1], 6 * 3_600_000), num(rec[2], 100_000), Math.min(time(rec[3], now), now)]; // a clock that runs ahead cannot clear levels next week
    }
    if (Object.keys(levels).length) g.l = levels;
    const best = num(game.best, bestMax(slug));
    if (best) g.best = best;
    const runs = entries(game.d)
      .filter(([day, n]) => DAY.test(day) && day >= FIRST_DAY && day <= dayOf(now) && Number.isFinite(n) && n >= 0 && n <= bestMax(slug))
      .sort(([a], [b]) => (a < b ? 1 : -1));
    if (runs.length) g.d = Object.fromEntries(runs.slice(0, MAX_DAYS).map(([day, n]) => [day, Math.round(n)]));
    const played = time(game.p, now);
    if (played) g.p = played;
    const save = sanitizeSave(game.s, now);
    if (save) g.s = save;
    if (Object.keys(g).length) out.games[slug] = g;
  }

  const days = entries(raw.days).filter(([day, n]) => DAY.test(day) && day <= addDays(dayOf(now), 1) && num(n, 10_000) > 0).sort(([a], [b]) => (a < b ? 1 : -1));
  for (const [day, n] of days.slice(0, MAX_DAYS)) out.days[day] = num(n, 10_000);

  for (const [id, counters] of entries(raw.dev).slice(0, MAX_DEVICES)) {
    if (!ID.test(id) || !counters || typeof counters !== "object") continue;
    out.dev[id] = Object.fromEntries(COUNTERS.map((c) => [c, num(counters[c], COUNTER_MAX[c] ?? 1e7)]));
  }
  for (const [id, at] of entries(raw.badges).slice(0, 100)) if (BADGE.test(id) && time(at, now)) out.badges[id] = time(at, now);
  return out;
}

const minKnown = (a, b) => (a && b ? Math.min(a, b) : a || b);

/** Combines two sanitized profiles. Order does not matter and merging twice changes nothing. */
export function merge(a, b) {
  const out = { v: 1, since: minKnown(a.since, b.since), games: {}, days: { ...a.days }, dev: { ...a.dev }, badges: { ...a.badges } };
  for (const slug of new Set([...Object.keys(a.games), ...Object.keys(b.games)])) {
    const x = a.games[slug] ?? {};
    const y = b.games[slug] ?? {};
    const g = {};
    const levels = { ...x.l };
    for (const [level, r] of Object.entries(y.l ?? {})) {
      const q = levels[level];
      levels[level] = q ? [Math.max(q[0], r[0]), minKnown(q[1], r[1]), minKnown(q[2], r[2]), minKnown(q[3], r[3])] : r;
    }
    if (Object.keys(levels).length) g.l = levels;
    const best = Math.max(x.best ?? 0, y.best ?? 0);
    if (best) g.best = best;
    if (x.d || y.d) {
      g.d = { ...x.d };
      for (const [day, n] of Object.entries(y.d ?? {})) g.d[day] = Math.max(g.d[day] ?? 0, n);
    }
    const played = Math.max(x.p ?? 0, y.p ?? 0);
    if (played) g.p = played;
    const save = mergeSave(x.s, y.s);
    if (save) g.s = save;
    out.games[slug] = g;
  }
  for (const [day, n] of Object.entries(b.days)) out.days[day] = Math.max(out.days[day] ?? 0, n);
  for (const [id, c] of Object.entries(b.dev)) {
    const mine = out.dev[id];
    out.dev[id] = mine ? Object.fromEntries(COUNTERS.map((k) => [k, Math.max(mine[k] ?? 0, c[k] ?? 0)])) : c;
  }
  for (const [id, at] of Object.entries(b.badges)) out.badges[id] = minKnown(out.badges[id], at);
  return out;
}

// ---------- play that nobody can do ----------
// Results come from the player's own browser, so a made-up profile can look like a real one. These limits do not prove
// anything; they keep a fake from jumping ahead of everyone who plays, and mark it for the admins (routes/players.js
// can hide a player). What a multiplayer match decides must never come this way: the server that runs it writes it.

/** First clears one player can make: this many within each stretch of time. */
const PACE = [[60, 10 * 60_000], [400, 24 * 3_600_000]];

/** How many levels, and days with a run in a game, an account can add at once: room for all the play from before signing in, then it fills up again. */
export const ROOM_MAX = 1000;
const ROOM_EVERY = 20_000; // one more level each 20 seconds

/** The room an account has now, from what it had at `at`. */
export const roomNow = (room, at, now) => Math.min(ROOM_MAX, room + Math.max(0, now - at) / ROOM_EVERY);

/**
 * Takes the new levels and days with a run in `incoming` that fit in `room`, oldest first, and leaves the rest out. Nothing is lost for a
 * real player: the browser keeps its own copy and sends it again. Returns { profile, added, held }.
 */
export function admit(stored, incoming, space) {
  const room = Math.floor(space);
  const fresh = [];
  for (const [slug, game] of Object.entries(incoming.games)) {
    const { l = {}, d = {} } = stored.games[slug] ?? {};
    for (const [level, rec] of Object.entries(game.l ?? {})) if (!Object.hasOwn(l, level)) fresh.push({ slug, part: "l", key: level, at: rec[3] });
    for (const day of Object.keys(game.d ?? {})) if (!Object.hasOwn(d, day)) fresh.push({ slug, part: "d", key: day, at: Date.parse(day) });
  }
  if (fresh.length <= room) return { profile: incoming, added: fresh.length, held: 0 };
  fresh.sort((a, b) => a.at - b.at);
  const games = { ...incoming.games };
  for (const { slug, part, key } of fresh.slice(room)) {
    const { [key]: _, ...rest } = games[slug][part];
    games[slug] = { ...games[slug], [part]: rest };
    if (!Object.keys(rest).length) delete games[slug][part];
  }
  return { profile: { ...incoming, games }, added: room, held: fresh.length - room };
}

/**
 * Takes the date off first clears that come faster than anyone plays, so they count for the all-time points but not for
 * a day, week or month. Changes the profile; returns how many. Doing it again changes nothing.
 */
export function pace(profile) {
  const clears = Object.entries(profile.games)
    .flatMap(([slug, game]) => Object.entries(game.l ?? {}).map(([level, rec]) => ({ slug, level: Number(level), rec })))
    .filter(({ rec }) => rec[3])
    .sort((a, b) => a.rec[3] - b.rec[3] || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : a.level - b.level));
  const kept = [];
  let cut = 0;
  for (const { rec } of clears) {
    if (PACE.some(([most, span]) => kept.length >= most && rec[3] - kept[kept.length - most] < span)) {
      rec[3] = 0;
      cut++;
    } else kept.push(rec[3]);
  }
  return cut;
}

/** Endless scores in a raw profile that no run can reach (sanitize drops them): the games they are for. */
export const impossibleBests = (raw) => entries(raw?.games).filter(([slug, game]) => GAME_SLUGS.has(slug) && game?.best > bestMax(slug)).map(([slug]) => slug);

/** 00:00 UTC of the day `now` falls in. */
export const dayStart = (now = Date.now()) => new Date(now).setUTCHours(0, 0, 0, 0);
/** Monday 00:00 UTC of the week `now` falls in. */
export function weekStart(now = Date.now()) {
  const d = new Date(now);
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.getTime();
}
export const monthStart = (now = Date.now()) => Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), 1);

/** Days the site has existed, with one to spare for time zones. */
const daysOpen = (now) => Math.max(1, Math.round((Date.parse(dayOf(now)) - Date.parse(FIRST_DAY)) / 86_400_000) + 2);

/** Current and best run of consecutive days with play. The current run counts while its last day is recent. */
export function streaks(days, now = Date.now()) {
  const list = Object.keys(days).filter((d) => days[d] > 0).sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const day of list) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  // Days are in the player's own time zone, so "recent" allows a day either side of today in UTC.
  const current = prev && prev >= addDays(dayOf(now), -1) ? run : 0;
  const most = daysOpen(now);
  return { current: Math.min(current, most), best: Math.min(best, most), lastDay: prev };
}

/** How many of a game's days with a run are `start` (00:00 UTC of some day) or later. */
const runsSince = (game, start) => Object.keys(game.d ?? {}).filter((day) => day >= dayOf(start)).length;

/** Points from the levels first cleared, and the runs finished, at `start` or later. */
export function pointsSince(games, start) {
  let points = 0;
  for (const game of Object.values(games)) {
    for (const [stars, , , at] of Object.values(game.l ?? {})) if (at >= start) points += levelPoints(stars);
    points += RUN_POINTS * runsSince(game, start);
  }
  return points;
}

/** The longest run of days in a row reached on `from` or later. The run may have started before that day. */
export function longestStreak(days, from, now = Date.now()) {
  let best = 0;
  let run = 0;
  let prev = null;
  for (const day of Object.keys(days).filter((d) => days[d] > 0).sort()) {
    run = prev && addDays(prev, 1) === day ? run + 1 : 1;
    if (day >= from) best = Math.max(best, run);
    prev = day;
  }
  return Math.min(best, daysOpen(now));
}

/** The numbers the leaderboards sort by. */
export function summarize(profile, now = Date.now()) {
  const week = weekStart(now);
  const month = monthStart(now);
  let points = 0;
  let clears = 0;
  let stars = 0;
  let weekPts = 0;
  let monthPts = 0;
  const boards = [];
  for (const [slug, game] of Object.entries(profile.games)) {
    let gameStars = 0;
    let gameClears = 0;
    for (const [s, , , at] of Object.values(game.l ?? {})) {
      const p = levelPoints(s);
      points += p;
      gameClears++;
      gameStars += s;
      if (at >= week) weekPts += p;
      if (at >= month) monthPts += p;
    }
    points += RUN_POINTS * runsSince(game, 0);
    weekPts += RUN_POINTS * runsSince(game, week);
    monthPts += RUN_POINTS * runsSince(game, month);
    clears += gameClears;
    stars += gameStars;
    if (gameClears) boards.push({ g: slug, v: gameStars * 1000 + gameClears, c: gameClears, s: gameStars });
    // A level game's Endless record is shown on the profile but not ranked: its board sorts by stars.
    else if (game.best && !LEVELS[slug]) boards.push({ g: slug, v: game.best, c: 0, s: 0 });
  }
  const { current, best, lastDay } = streaks(profile.days, now);
  return {
    points,
    clears,
    stars,
    weekKey: week,
    weekPts,
    monthKey: month,
    monthPts,
    streak: current,
    streakDay: lastDay ?? "",
    bestStreak: best,
    boards,
  };
}
