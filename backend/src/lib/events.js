// Checks one batch from the site's tracker (src/lib/telemetry in the site) and turns it into clean rows.
// Anything malformed is dropped quietly: telemetry must never break a game, and a bad row must never get stored.
import { ENDLESS, GAME_SLUGS } from "../games.js";

const ID = /^[A-Za-z0-9_-]{8,64}$/;
const REASON = /^[a-z_]{1,20}$/;
const HOUR = 60 * 60 * 1000;
export const MAX_EVENTS = 50;

const OUTCOME_OF = { level_win: "win", level_fail: "fail", level_restart: "restart", level_quit: "quit", score_end: "end" };
export const EVENT_TYPES = new Set(["game_open", "heartbeat", ...Object.keys(OUTCOME_OF)]);

const int = (value, max) => (Number.isFinite(value) && value >= 0 && value <= max ? Math.round(value) : undefined);

/** Returns `{ anonId, since, sessionId, dev, events }` or null when the batch as a whole is unusable. */
export function parseBatch(body, now = Date.now()) {
  if (!body || typeof body !== "object") return null;
  const { anonId, sessionId } = body;
  if (typeof anonId !== "string" || !ID.test(anonId)) return null;
  if (typeof sessionId !== "string" || !ID.test(sessionId)) return null;
  if (!Array.isArray(body.events) || body.events.length === 0 || body.events.length > MAX_EVENTS) return null;
  const since = int(body.since, now + HOUR) ?? now;

  const events = [];
  for (const raw of body.events) {
    if (!raw || typeof raw !== "object" || !EVENT_TYPES.has(raw.type)) continue;
    // A clock that is badly off (or a batch replayed days later) is filed under now.
    const ts = Number.isFinite(raw.ts) && Math.abs(raw.ts - now) < 24 * HOUR ? raw.ts : now;
    const event = { type: raw.type, ts, activeMs: int(raw.activeMs, 6 * HOUR) ?? 0 };
    if (raw.game !== undefined || raw.type !== "heartbeat") {
      if (!GAME_SLUGS.has(raw.game)) continue;
      event.game = raw.game;
    }
    if (OUTCOME_OF[raw.type]) {
      const level = ENDLESS.has(event.game) ? 0 : int(raw.level, 1000);
      if (level === undefined || (level === 0 && !ENDLESS.has(event.game))) continue;
      Object.assign(event, {
        outcome: OUTCOME_OF[raw.type],
        level,
        attemptId: typeof raw.attemptId === "string" && ID.test(raw.attemptId) ? raw.attemptId : undefined,
        ms: int(raw.ms, 6 * HOUR),
        moves: int(raw.moves, 100_000),
        stars: raw.type === "level_win" ? int(raw.stars, 3) : undefined,
        hints: int(raw.hints, 99) ?? 0,
        retries: int(raw.retries, 9999) ?? 0,
        replay: raw.replay === true,
        reason: typeof raw.reason === "string" && REASON.test(raw.reason) ? raw.reason : undefined,
        score: raw.type === "score_end" ? int(raw.score, 1e9) : undefined,
      });
    }
    events.push(event);
  }
  return { anonId, since, sessionId, dev: body.dev === true, events };
}
