/**
 * When to ask a guest to sign in: after ten minutes of real play (time with input on a game's page, over any number of
 * visits), but never during a round: the popup (src/components/player/SignInNudge.tsx) waits for its end. Kept in this
 * browser. Asking again takes ten more minutes of play and a day, then three days, then a week.
 */
const KEY = "oolo.nudge.v1";
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const ASK_AFTER = 10 * MINUTE;
const WAIT_DAYS = [1, 3, 7];

interface Nudge {
  /** Play since the last time we asked. */
  ms: number;
  /** Not before this time. */
  until: number;
  /** How often we asked. */
  asked: number;
}

/** Without storage a page would ask again on every visit, so it never asks. */
function read(): Nudge | null {
  try {
    const n = JSON.parse(localStorage.getItem(KEY) || "{}") ?? {};
    return { ms: Number(n.ms) || 0, until: Number(n.until) || 0, asked: Number(n.asked) || 0 };
  } catch {
    return null;
  }
}

function write(n: Nudge): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(n));
    return true;
  } catch {
    return false;
  }
}

export function countPlay(ms: number) {
  const n = read();
  if (n) write({ ...n, ms: n.ms + ms });
}

/** Whether it is time to ask, once the round is over. */
export function shouldAsk(now = Date.now()): boolean {
  const n = read();
  return !!n && n.ms >= ASK_AFTER && now >= n.until;
}

/** Call when the popup opens. False when that can't be remembered: then it must stay closed. */
export function markAsked(now = Date.now()): boolean {
  const asked = read()?.asked ?? 0;
  return write({ ms: 0, until: now + WAIT_DAYS[Math.min(asked, WAIT_DAYS.length - 1)] * DAY, asked: asked + 1 });
}
