# Player data, profiles, leaderboards and sign-in: plan

Status: phase 1 (telemetry) built: `backend/src/routes/events.js`, `backend/src/jobs/rollup.js`, `src/lib/telemetry/`,
`public/shared/gshell.js` (`GS.level / GS.win / GS.fail / GS.hint`), `/privacy`, `/terms`. Phase 2 (dashboard) built:
`backend/src/routes/admin.js`, `src/app/developer/dashboard/`. Leaderboards tab waits for phase 5. Not yet deployed.
Profiles + leaderboards MVP built: browser profile `src/lib/player/` (fed by every telemetry event, plus the games'
own saves), sync `PUT /api/me/profile` (`backend/src/lib/profile.js`: one merged JSON per account, per-device counters),
`GET /api/leaderboard` (week / month / all / streak / per game), pages `/profile` and `/leaderboard`, 24 badges.
Points are simpler than section 10 for now: 50 per cleared level + 25 per star, and 50 once a day in each game for a finished endless run or another win on a cleared level; no Brain Score yet.
Date: 2026-12-12

## 1. Goals, in one line each

1. **Know how every game is played** (signed in or not): which games people open, how far they get, where they
   get stuck, how long they spend, which games they like. Shown on an admin-only `/developer` dashboard.
2. **Tell each player how good they are**: "Faster than 82% of players" on every win, ready to share.
3. **A player profile**: games played, stars, speed, skills, a Brain Score, streaks.
4. **Sign in to keep it**: progress is synced to the account, so it follows you to any device and never has to be
   replayed. Signed out, everything still works from this browser's storage.
5. **Leaderboards**: all time, this month, this week, and per game.

## 2. What exists today (and what it means for the plan)

| Fact | Consequence |
| --- | --- |
| 29 live games. 6 are React (`src/games/*`), 23 are standalone HTML pages in `public/<game>/`, shown in an iframe. | Two places to instrument. |
| All 23 standalone games load `public/shared/gshell.js`. | One shared hook: add `GS.event(...)` there and every standalone game can report with ~4 one-line calls. |
| The standalone games send **no analytics at all** today. React games send only `level_started` / `level_won` (and Dig & Drop `level_restarted`) to PostHog + GA. | Retries, give-ups, play time are not measured anywhere yet. |
| Progress lives in localStorage in **three formats** (`oolo.<slug>.progress.v1`, `<slug>-v1` 0-based, `<slug>-v1` 1-based). `src/lib/resume.ts` already reads all three. | Sync can be done by one adapter that reads/writes these keys; games do not need to change how they save. |
| Stars mean different things: time-based in some games, moves vs par in others (e.g. Water Sort), score in Stardrop (endless). | Each game needs a declared **metric**: `time`, `moves` or `score`. |
| `/developer` is a public page with per-browser test switches. | The analytics part must be **admin-only** (checked on the server), the switches can stay public. |
| Atlas: the API currently points at the shared free `Cluster0` in the `blog` project (512 MB, shared with 7 other databases). | Storage is the main constraint. Plan stores **counters, not logs** (section 6). Recommend a separate Atlas project + free cluster for oolo. |
| PostHog is already installed (free tier: 1M events/month, session replay). | Keep it for funnels and replays. Our own DB is needed anyway for percentiles, profiles and leaderboards. |

## 3. Identity: who is the player?

- **anonId**: random id created on first visit, kept in localStorage (`oolo.anon.v1`). Every event carries it, so
  signed-out players are counted and their history can be attached to their account later.
- **sessionId**: new after 30 minutes without activity.
- **userId**: set when signed in (from the session cookie; never sent by the client).
- The dashboard counts an account once, with all its browsers (`backend/src/lib/link.js`).
- On sign-in, the server links the anonId to the user (`user.anonIds[]`), so the attempts they played before
  signing in count toward their profile and leaderboard **once** (only from that device's progress merge, see 7).

Not tracked: IP addresses (only used for rate limiting, never stored), fingerprinting, anything outside the games.

## 4. What we collect: the events

One small client library (`src/lib/telemetry/`) used by the React games, the home page, and (through
`gshell.js` → `window.parent`) the standalone games. Events are queued in memory, flushed every 10 s and on
page hide with `navigator.sendBeacon` to `POST /api/events` (batches of up to 50). They are also forwarded to
the existing `track()` so PostHog keeps working.

Common fields: `v` (schema version), `anonId`, `sessionId`, `ts`, `game`, `level`, `attemptId`.

| Event | When | Extra fields |
| --- | --- | --- |
| `game_open` | Game page shown | `from` (home card, continue card, search, direct) |
| `level_start` | A level begins (new attemptId) | `replay` (already cleared?) |
| `level_win` | Level solved | `activeMs`, `moves`, `stars`, `hintsUsed`, `boostersUsed`, `firstClear`, `retriesBefore` |
| `level_fail` | The game ends the try (timer out, out of moves, bees got through) | `activeMs`, `reason` |
| `level_restart` | Player restarts the same level | `activeMs` |
| `level_quit` | Left an unsolved level: went to another level, the map, another game, closed the tab, or idle 5 min | `activeMs`, `reason` |
| `hint_used` / `booster_used` | As now | `kind` |
| `score_end` | Endless games (Stardrop) game over | `score`, `drops`, `activeMs` |
| `result_shared` | Share button | `channel` |
| `game_rating` | Player answers "Enjoying X? 👍 / 👎" | `value` |
| `heartbeat` | Every 30 s while playing and active | `activeMs` since last |

Definitions that matter:

- **Active time**: tab visible **and** input in the last 60 s. A tab left open overnight does not count.
  `gshell.js` forwards a throttled activity ping from inside the iframe.
- **Retry** = `level_restart` or `level_fail` followed by a new start of the same level.
- **Give up** = `level_quit` without ever winning that level in that session. A player who quits and comes back
  to win later is counted as "came back".
- **First clear**: the first ever win of a level by that player. Only first clears are used for percentiles,
  so replaying a level you know does not distort "better than X%".
- **Developer mode**: when "unlock all levels" is on, or on `localhost`, events are tagged `dev` and left out
  of all stats and leaderboards.

Liking a game is measured from behaviour (return rate, depth, play time) plus a light explicit signal:
a 👍/👎 prompt shown once per game after the player's 3rd cleared level, and a ❤️ on the game page.

## 5. The metrics we derive

**Per game**: opens, unique players, starts, clears, completion rate (clears / starts), average active minutes
per player, median level reached, % reaching level 5 / 10 / last, return rate next day and next week (D1/D7),
👍 ratio, **Fun Score** (see below).

**Per level** (the "where do people get stuck" view): players who reached it, attempts, clear rate, median /
p25 / p75 solve time (or moves), star split (1/2/3), average retries before clear, quit rate, hint rate.
A level is flagged as a **difficulty spike** when its clear rate is much lower, or its quit rate much higher,
than the levels around it.

**Fun Score** (0–100, for ranking games against each other):
30% D7 return rate · 25% median levels cleared (vs game length) · 20% active minutes per player ·
15% 👍 ratio · 10% share rate. Each part is turned into a percentile among all games first, so no single
number dominates. Weights live in one config and can be tuned.

**Site**: daily / weekly / monthly active players, new vs returning, sessions per player, active minutes per
player per day, sign-in rate, top games by each metric.

## 6. Storage: counters, not logs

At a few thousand players a day, raw events would fill 512 MB in weeks. So the API updates small counters as
events arrive and keeps only a short window of raw data:

| Collection | One document per | Kept | Used for |
| --- | --- | --- | --- |
| `users` (exists) | player | forever | profile, totals, Brain Score, skills, flags (banned, hidden from boards), `anonIds` |
| `progress` | player × game | forever | synced stars and bests per level |
| `attempts` | finished attempt (win, fail, restart, quit) ~150 bytes | 45 days (TTL index) | nightly roll-ups, debugging, cheat review |
| `daily_activity` | day × anonId | 90 days | active players, active minutes, sessions, retention |
| `daily_game_stats` | day × game | forever | dashboard charts (written by the nightly job) |
| `daily_level_stats` | day × game × level | forever | level funnel, spikes, star split, medians |
| `level_histograms` | game × level × metric | forever, `$inc` on each first clear | instant "better than X%" |
| `points` | player × period (`2026-W50`, `2026-12`, `all`) | forever | leaderboards |

A **nightly job** (00:10 UTC, inside the API, with a lock so only one instance runs it) rolls yesterday's
`attempts` and `daily_activity` into the `daily_*` stats and recomputes Brain Scores. Charts older than 45 days
read the roll-ups only.

## 7. Sign-in and sync

- **Sign-in UI**: "Sign in with Google" button in the site header and on the profile page, plus a popup
  after ten minutes of play, never during a round: after a cleared level or finished run, or on leaving the game (`src/components/player/SignInNudge.tsx`).
- **Games keep saving to localStorage exactly as now.** A sync layer (one adapter per save format, built on
  `resume.ts`) translates to a common shape: `{ level: { stars, bestMs, bestMoves, clearedAt } }`.
- **On sign-in**: download the account's progress, merge with this browser's (highest stars, lowest time / moves,
  earliest clear date), write the result to both. The merge has no conflicts because max/min give the same
  answer in any order.
- **While signed in**: each `level_win` also updates `progress` on the server. On every page load the site pulls
  and merges before the game loads, so a level cleared on the phone is unlocked on the laptop.
- **Sign out**: local progress stays on the device (it is already merged). Signing in as someone else
  never merges it: that player's saves are put aside on the device until they sign in there again
  (`src/lib/player/save-owner.ts`). Only play from before anyone signed in goes to the first account that does.
- **Delete account**: `DELETE /api/me` removes the user, progress and points; attempts are anonymised.

## 8. "Better than X%" and sharing

- On every **first clear**, the win screen asks `GET /api/stats/rank?game&level&metric&value` (works signed out).
  The API answers from `level_histograms` (log-scale buckets, cached in memory for 5 minutes).
- Shown only when the level has at least **30** first clears; before that: "You're one of the first 30 to solve it".
- Text: "Faster than 82% of players" (time), "Fewer moves than 74% of players" (moves), "Top 5% score" (score).
- **Share**: a link `oolo.live/r/<id>` with a generated image (we already generate OG images in `src/lib/og.tsx`):
  game, level, stars, time, the percentile, and "Can you beat it?". Opening the link goes to that level.

## 9. Player profile and Brain Score

**Not "IQ".** A puzzle site cannot measure IQ, and calling it that would be misleading (and is a policy risk for
ads and app stores). We call it the **Oolo Brain Score**, explain it is relative to other Oolo players, and keep it
fun.

**Brain Score (0–1000)**
1. For each first clear, a performance value `p` = the player's percentile on that level (time or moves),
   with stars as a fallback when the level has under 30 clears. Using a hint caps `p` at 40.
2. Each level has a difficulty weight from its global clear rate (harder levels count more).
3. **Skill scores**: weighted average of `p` over the last 50 clears in the games tagged with that skill, pulled
   toward 50 when there are few clears (so one lucky level is not "genius").
4. **Brain Score** = average of the skill scores the player has data for, scaled to 0–1000, plus up to 100 for
   breadth (number of skills played). Shown with the player's global percentile.
5. Titles: Curious (0–299) · Sharp (300–499) · Clever (500–649) · Brilliant (650–799) · Mastermind (800–899) ·
   Genius (900+).

**Skills and a first draft of the game mapping** (to review; most games train more than one):

| Skill | Games |
| --- | --- |
| Logic | Trail, Parcel, Neon Link, Lumen Board, Glaze |
| Spatial | Tumble Brick, Critter Crate, Snapfit, Tile Tales, Pipe Bloom, Mowbot |
| Planning | Water Sort, Sizzle Sort, Dig & Drop, Sprout Splash, Loot Lasso |
| Words | Wordwind |
| Numbers | Picto Sums, Twofold, Fair Slice |
| Focus (observation) | Still Bug, Double Take |
| Reflex (timing) | Loop Line, Buzz Off, Brick Breach, Fair Slice |

Endless Stardrop counts toward play stats and its own board, not the Brain Score.

**Profile page `/profile`** (also works signed out, from this browser's data, with a "sign in to save" banner):
- Header: avatar, name, member since, Brain Score + title + "better than X% of players", current streak.
- Totals: games played, levels cleared, stars (and 3-star rate), active play time, best streak.
- Skill radar chart (7 skills).
- Speed: median percentile across first clears; Persistence: share of tough levels cleared after retrying;
  Independence: clears without hints.
- Per game cards: levels x / N, stars, average percentile, "Continue at level 12".
- Later: achievements (first 3-star, 7-day streak, all levels of a game, top 10% on 10 levels, ...).

## 10. Leaderboards

**Points** (earned only when you improve, so replaying a solved level cannot farm points):
- Clearing a level for the first time: difficulty tier points (Easy 10, Medium 20, Hard 30, Expert 40, using the
  same four tiers `gshell.js` already shows) × stars.
- Raising stars later: the difference.
- First-clear speed bonus: tier points × percentile / 100 (only on first clear).
- A daily streak bonus of +5 per day (capped).

**Boards**: All time, This month, This week (Monday 00:00 UTC), per game (stars, then total time), Stardrop high
scores. Top 100 plus "your position". Signed-in players only; names are the Google first name + last initial by
default, changeable to a nickname (filtered for bad words).

Weekly boards can go quiet for veterans who have cleared everything. A **Daily Puzzle** (one fresh level per day
from a rotating game) is the natural follow-up and gives everyone something to score each week.

**Anti-cheat** (the client is never fully trusted; these flag, they do not silently ban):
- Plausibility: a first clear faster than half of the level's 1st-percentile time is flagged.
- Order: clearing level N without levels before it (dev mode skips them) is excluded from points.
- Rate: more than ~20 clears a minute, or a large progress jump at sync, is flagged.
- Dev-mode and localhost events never score.
- Flagged runs wait in a review list on the dashboard; an admin can approve, remove, or hide a player.

## 11. The `/developer` analytics dashboard

Access: signed-in users whose email is in `ADMIN_EMAILS` (server-side check on every `/api/admin/*` call).
Everyone else keeps seeing today's testing switches only.

Tabs:
1. **Overview**: DAU / WAU / MAU, new vs returning, active minutes per player, sessions, sign-in rate, level
   clears per day, 30-day trend charts, today's live counter.
2. **Games**: sortable table of every game (opens, players, clears, completion rate, minutes per player,
   median level reached, D1 / D7, 👍 ratio, Fun Score). Click a game for:
3. **Game detail**: level funnel (players reaching each level, showing drop-off), per-level table (attempts,
   clear rate, median and p25–p75 time or moves, star split, retries, quit rate, hints), difficulty spikes
   highlighted, time-to-clear distribution for the selected level.
4. **Players**: search by email or name, player profile as the admin sees it, link history, hide / ban.
5. **Leaderboards**: current boards and the flagged-runs review list.
6. **Health**: events per minute, rejected events, database size against the 512 MB limit.

Date range picker (7 / 30 / 90 days / custom) and "exclude new players" filter on every tab.

## 12. API additions

| Method & path | Who | Purpose |
| --- | --- | --- |
| `POST /api/events` | anyone | batch of events (validated, ≤ 50, rate-limited per anonId and IP) |
| `GET /api/stats/rank` | anyone | percentile for a result |
| `GET /api/progress` · `POST /api/progress/merge` | signed in | sync |
| `GET /api/me/profile` · `PATCH /api/me` · `DELETE /api/me` | signed in | profile, nickname, delete account |
| `GET /api/profile/:handle` | anyone | public profile (later) |
| `GET /api/leaderboard?period=week\|month\|all&game=` | anyone | boards |
| `GET /api/admin/...` | admins | dashboard data |

## 13. Build order

Each phase ships on its own and is useful by itself. Analytics come first because percentiles and the Brain
Score need weeks of data before they mean anything.

| Phase | What | Rough size |
| --- | --- | --- |
| 0. Foundations | Separate Atlas project + free cluster, hosting for the API at `api.oolo.live`, `/privacy` and `/terms` pages (Google needs them before the consent screen can be published), `ADMIN_EMAILS` | small |
| 1. Telemetry | Client tracker, `gshell.js` bridge, instrument all 29 games (start, win, fail, restart, quit, hints), `POST /api/events`, `attempts`, `daily_activity`, histograms, nightly roll-up | large (23 games × a few lines, plus 6 React games) |
| 2. Dashboard | Admin check, `/api/admin/*`, the six tabs on `/developer` | medium |
| 3. Sign-in + sync | Header button, save prompt, progress adapters, merge, delete account | medium |
| 4. Profile + rank | `/profile`, Brain Score + skills job, "better than X%" on win screens, share links and images | medium |
| 5. Leaderboards | Points, boards page, anti-cheat flags, review list | medium |
| 6. Extras | 👍/👎 prompt, achievements, streak rewards, Daily Puzzle | later |

## 14. Decisions needed before building

1. **Where the API runs.** Recommended: a Node.js host at `api.oolo.live` (Hostinger, since the project already
   has a Hostinger token, or Render / Railway). Same-site subdomain keeps the login cookie simple.
   Alternative: move the routes into Next.js on Vercel (no extra server, but the Express backend we just built
   would be rewritten as route handlers).
2. **Separate Atlas cluster for oolo** (recommended) vs sharing `Cluster0` with the other projects.
3. **"Brain Score" instead of "IQ"** (recommended).
4. **Leaderboard names**: first name + initial by default with optional nickname (recommended), or nickname only.
5. **Analytics consent**: anonymous, first-party, no ads profiling, so a notice in the privacy page is the
   minimum; a consent banner only for EU/UK visitors if you want to be strict.
