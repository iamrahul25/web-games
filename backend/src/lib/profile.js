// A player's profile: the same JSON the site keeps in the browser (src/lib/player/profile.ts), stored per account.
// Every field merges without losing play from any device: best results keep the best, per-device counters keep each
// device's highest count, so syncing the same data twice never counts it twice.
//
//   games[slug].l[level] = [stars, bestMs, bestMoves, firstClearAt]   (0 = unknown)
//   games[slug].best     = best score (endless games)
//   games[slug].p        = last played (ms)
//   days[YYYY-MM-DD]     = levels finished that day, in the player's own time zone
//   dev[deviceId]        = counters from one browser: wins, fails, ms (active play) ...
//   badges[id]           = when it was earned
import { addDays, dayOf } from "./day.js";
import { LEVELS } from "../games.js";

export const COUNTERS = ["wins", "fails", "quits", "restarts", "hints", "ms", "runs", "comebacks", "hintFree", "night", "early"];
const COUNTER_MAX = { ms: 1e10 };
const ID = /^[A-Za-z0-9_-]{8,64}$/;
const BADGE = /^[a-z0-9-]{2,32}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const EARLIEST = Date.UTC(2025, 0, 1);
const MAX_DAYS = 400;
const MAX_DEVICES = 20;

/** Points for one cleared level: 50 for the clear, 25 per star. */
export const levelPoints = (stars) => 50 + 25 * stars;

const num = (value, max, min = 0) => (Number.isFinite(value) && value >= min && value <= max ? Math.round(value) : 0);
const time = (value, now) => (Number.isFinite(value) && value >= EARLIEST && value <= now + 86_400_000 ? Math.round(value) : 0);
const entries = (value) => (value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value) : []);

/** Keeps only what a real game could produce. Anything else is dropped quietly. */
export function sanitize(raw, now = Date.now()) {
  const out = { v: 1, since: 0, games: {}, days: {}, dev: {}, badges: {} };
  if (!raw || typeof raw !== "object") return out;
  out.since = time(raw.since, now);

  for (const [slug, game] of entries(raw.games)) {
    if (!(slug in LEVELS) || !game || typeof game !== "object") continue;
    const g = {};
    const levels = {};
    for (const [key, rec] of entries(game.l)) {
      const level = Number(key);
      if (!Number.isInteger(level) || level < 1 || level > LEVELS[slug] || !Array.isArray(rec)) continue;
      levels[level] = [num(rec[0], 3), num(rec[1], 6 * 3_600_000), num(rec[2], 100_000), time(rec[3], now)];
    }
    if (Object.keys(levels).length) g.l = levels;
    const best = num(game.best, 1e9);
    if (best) g.best = best;
    const played = time(game.p, now);
    if (played) g.p = played;
    if (Object.keys(g).length) out.games[slug] = g;
  }

  const days = entries(raw.days).filter(([day, n]) => DAY.test(day) && num(n, 10_000) > 0).sort(([a], [b]) => (a < b ? 1 : -1));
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
    const played = Math.max(x.p ?? 0, y.p ?? 0);
    if (played) g.p = played;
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

/** Monday 00:00 UTC of the week `now` falls in. */
export function weekStart(now = Date.now()) {
  const d = new Date(now);
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.getTime();
}
export const monthStart = (now = Date.now()) => Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), 1);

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
  return { current, best, lastDay: prev };
}

/** Midnight UTC of the day `now` falls in. */
export const dayStart = (now = Date.now()) => new Date(now).setUTCHours(0, 0, 0, 0);

/** Raise this when summarize() changes: the server then refreshes every stored profile once (jobs/resummarize.js). */
export const SUMMARY_VERSION = 2;

/** One number that sorts a game's board by stars, then by levels cleared. */
export const boardValue = (stars, clears) => stars * 1000 + clears;
export const splitBoardValue = (v) => ({ stars: Math.floor(v / 1000), clears: v % 1000 });

/** The numbers the leaderboards sort by. A level counts in the day, week and month it was first cleared. */
export function summarize(profile, now = Date.now()) {
  const tally = () => ({ pts: 0, clears: 0, stars: 0 });
  const from = { day: dayStart(now), week: weekStart(now), month: monthStart(now), all: -1 };
  const total = { day: tally(), week: tally(), month: tally(), all: tally() };
  const boards = [];
  for (const [slug, game] of Object.entries(profile.games)) {
    const mine = { day: tally(), week: tally(), month: tally(), all: tally() };
    const days = {};
    for (const [s, , , at] of Object.values(game.l ?? {})) {
      if (at) days[dayOf(at)] = 1;
      for (const period of Object.keys(from)) {
        if (at < from[period]) continue;
        for (const t of [total[period], mine[period]]) {
          t.pts += levelPoints(s);
          t.clears++;
          t.stars += s;
        }
      }
    }
    const { all } = mine;
    if (all.clears) {
      const run = streaks(days, now);
      boards.push({
        g: slug,
        v: boardValue(all.stars, all.clears),
        c: all.clears,
        s: all.stars,
        dv: boardValue(mine.day.stars, mine.day.clears),
        wv: boardValue(mine.week.stars, mine.week.clears),
        mv: boardValue(mine.month.stars, mine.month.clears),
        k: run.current,
        kb: run.best,
        kd: run.lastDay ?? "",
      });
    }
    // A level game's Endless record is shown on the profile but not ranked: its board sorts by stars.
    else if (game.best && !LEVELS[slug]) boards.push({ g: slug, v: game.best, c: 0, s: 0 });
  }
  const { current, best, lastDay } = streaks(profile.days, now);
  return {
    sv: SUMMARY_VERSION,
    points: total.all.pts,
    clears: total.all.clears,
    stars: total.all.stars,
    dayKey: from.day,
    dayPts: total.day.pts,
    dayClears: total.day.clears,
    dayStars: total.day.stars,
    weekKey: from.week,
    weekPts: total.week.pts,
    weekClears: total.week.clears,
    weekStars: total.week.stars,
    monthKey: from.month,
    monthPts: total.month.pts,
    monthClears: total.month.clears,
    monthStars: total.month.stars,
    streak: current,
    streakDay: lastDay ?? "",
    bestStreak: best,
    boards,
  };
}
