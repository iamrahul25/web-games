// Test fixture only: made-up players for the dashboard API tests, written to the tests' in-memory MongoDB.
// Nothing in the app imports this, so it can never reach a real database.
//
// The numbers are shaped like real play: new players every day, fewer coming back each day after, some games
// liked more than others, levels getting harder with a few difficulty spikes, and players who give up.
import { ENDLESS, GAME_SLUGS } from "../../src/games.js";
import { rollupDay } from "../../src/jobs/rollup.js";
import { addDays, dayOf } from "../../src/lib/day.js";
import { User } from "../../src/models/User.js";
import { storeBatch } from "../../src/routes/events.js";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export async function seedDemo({ days = 60, seed = 7, log = console } = {}) {
  const rnd = random(seed);
  const pick = (list, weights) => {
    let r = rnd() * weights.reduce((s, w) => s + w, 0);
    for (let i = 0; i < list.length; i++) if ((r -= weights[i]) <= 0) return list[i];
    return list.at(-1);
  };
  const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const id = (prefix) => `${prefix}-${Math.floor(rnd() * 36 ** 8).toString(36).padStart(8, "0")}`;

  const slugs = [...GAME_SLUGS];
  const games = Object.fromEntries(
    slugs.map((slug) => [
      slug,
      {
        appeal: 0.3 + rnd() * 1.7,
        hardness: -0.5 + rnd() * 1.4,
        levels: ENDLESS.has(slug) ? 0 : 20 + Math.floor(rnd() * 4) * 10,
        spikes: new Set([5 + Math.floor(rnd() * 8), 14 + Math.floor(rnd() * 10)]),
        failsOut: rnd() < 0.55,
        secs: 15 + rnd() * 40,
      },
    ]),
  );
  const appeal = slugs.map((s) => games[s].appeal);

  const now = Date.now();
  const today = dayOf(now);
  const start = addDays(today, -(days - 1));
  const players = [];
  let accounts = 0;
  let batches = 0;

  for (let d = 0; d < days; d++) {
    const day = addDays(start, d);
    const dayStart = Date.parse(`${day}T00:00:00Z`);
    // Growth: about 10 new players a day at the start, about 35 by the end, a bump on weekends.
    const weekend = [0, 6].includes(new Date(dayStart).getUTCDay());
    const arrivals = Math.round((10 + (25 * d) / days) * (weekend ? 1.3 : 1) * (0.8 + rnd() * 0.4));
    for (let i = 0; i < arrivals; i++) {
      const favs = [pick(slugs, appeal), pick(slugs, appeal), pick(slugs, appeal)];
      players.push({ anonId: id("demo"), firstDay: d, skill: normal(), engage: 0.4 + rnd() * 1.2, favs, progress: {}, userId: null });
    }

    for (const p of players) {
      const age = d - p.firstDay;
      if (age < 0) continue;
      const back = age === 0 || rnd() < (0.32 * Math.exp(-age / 7) + 0.04) * p.engage;
      if (!back) continue;
      // About one in eight regulars signs in after a few visits.
      if (!p.userId && age > 2 && rnd() < 0.05) {
        accounts += 1;
        const user = await User.create({
          googleId: `demo-${accounts}-${seed}`,
          email: `demo.player${accounts}@example.com`,
          name: `Demo Player ${accounts}`,
          anonIds: [p.anonId],
        });
        p.userId = user._id;
      }

      const sessions = rnd() < 0.25 ? 2 : 1;
      for (let s = 0; s < sessions; s++) {
        // Busiest in the evening, India time (UTC 12-17).
        const hour = Math.min(23, Math.max(0, Math.round(14.5 + normal() * 4)));
        let ts = dayStart + hour * 60 * MINUTE + Math.floor(rnd() * 55 * MINUTE);
        if (day === today && ts > now - 2 * MINUTE) {
          if (rnd() < 0.6) continue;
          ts = now - Math.floor(rnd() * 25 * MINUTE) - 3 * MINUTE;
        }
        const sessionId = id("sess");
        const events = [];
        const gameCount = rnd() < 0.3 ? 2 : 1;
        for (let g = 0; g < gameCount; g++) {
          const slug = rnd() < 0.7 ? p.favs[Math.floor(rnd() * 3)] : pick(slugs, appeal);
          const game = games[slug];
          events.push({ type: "game_open", ts, activeMs: 0, game: slug });
          ts += 5000;
          if (ENDLESS.has(slug)) {
            const runs = 1 + Math.floor(rnd() * 4);
            for (let r = 0; r < runs; r++) {
              const ms = Math.round((40 + rnd() * 180) * 1000);
              ts += ms;
              const score = Math.max(0, Math.round(1500 * Math.exp(0.6 * normal() + 0.3 * p.skill)));
              events.push({ type: "score_end", ts, activeMs: ms, game: slug, level: 0, outcome: "end", ms, score, hints: 0, retries: 0, replay: false });
            }
            continue;
          }
          let level = (p.progress[slug] ?? 0) + 1;
          let toPlay = Math.round((2 + rnd() * 6) * game.appeal * p.engage);
          while (toPlay-- > 0 && level <= game.levels) {
            const difficulty = game.hardness + level * 0.07 + (game.spikes.has(level) ? 1.6 : 0);
            const pWin = 1 / (1 + Math.exp(-(p.skill - difficulty + 1.6)));
            let retries = 0;
            let done = false;
            while (!done) {
              const ms = Math.round(game.secs * 1000 * (1 + level * 0.06) * Math.exp(0.45 * normal()) * (game.spikes.has(level) ? 1.8 : 1));
              ts += ms;
              const hints = difficulty > 1 && rnd() < 0.2 ? 1 : 0;
              const base = { ts, activeMs: Math.round(ms * 0.92), game: slug, level, ms, hints, retries, replay: false };
              if (rnd() < pWin) {
                const stars = rnd() < 0.55 + 0.1 * p.skill ? 3 : rnd() < 0.7 ? 2 : 1;
                events.push({ type: "level_win", ...base, outcome: "win", stars, moves: Math.round(8 + level * 1.5 + Math.abs(normal()) * 6) });
                p.progress[slug] = Math.max(p.progress[slug] ?? 0, level);
                level += 1;
                done = true;
              } else if (rnd() < 0.18 + (game.spikes.has(level) ? 0.15 : 0)) {
                events.push({ type: "level_quit", ...base, outcome: "quit", reason: rnd() < 0.6 ? "leave" : "menu" });
                toPlay = 0;
                done = true;
              } else {
                events.push(
                  game.failsOut
                    ? { type: "level_fail", ...base, outcome: "fail", reason: rnd() < 0.5 ? "out_of_moves" : "time_up" }
                    : { type: "level_restart", ...base, outcome: "restart" },
                );
                retries += 1;
                if (retries > 6) done = true;
              }
            }
          }
          // Now and then a player replays an old level for more stars.
          if (rnd() < 0.15 && (p.progress[slug] ?? 0) > 1) {
            const ms = Math.round(game.secs * 800);
            ts += ms;
            events.push({ type: "level_win", ts, activeMs: ms, game: slug, level: 1, outcome: "win", ms, stars: 3, hints: 0, retries: 0, replay: true });
          }
        }
        const active = events.reduce((sum, e) => sum + e.activeMs, 0) + Math.round(rnd() * 60_000);
        events.push({ type: "heartbeat", ts: Math.min(ts, now), activeMs: active });
        const since = dayStart - (d - p.firstDay) * DAY + 1000;
        // A session that started a few minutes ago has not finished yet: keep only what already happened.
        const happened = events.filter((e) => e.ts <= now);
        if (!happened.length) continue;
        await storeBatch({ anonId: p.anonId, since, sessionId, events: happened }, p.userId);
        batches += 1;
      }
    }
    if (day < today) await rollupDay(day);
    if ((d + 1) % 10 === 0) log.log(`Demo data: ${d + 1}/${days} days, ${players.length} players, ${batches} sessions`);
  }
  return { players: players.length, sessions: batches, accounts };
}
