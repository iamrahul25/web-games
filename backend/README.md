# Backend

Node.js (Express) API with MongoDB and Google sign-in.

## Run

1. `npm install`
2. Fill in `.env` (see `.env.example`).
3. `npm run dev`, then open http://localhost:4000 to try signing in.

To sign in and test on localhost without touching real accounts, use `npm run dev:local` instead: the same server with
its own database in `backend/.local-db`. `npm run dev` uses the database in `.env`.

With `dev:local` the `/developer` dashboard, the leaderboards and the player pages still show real players: they read the
database in `.env.production` over a second, read-only connection (`src/lib/stats-source.js`). This computer's IP address has to be in Atlas > Network Access. Set
`STATS_MONGODB_URI=local` to see the local database there instead.

`npm test` checks the routes, and runs the telemetry pipeline against a throwaway in-memory MongoDB (downloaded on
first run).

A nightly job (00:10 UTC, in the server) rolls each day's attempts into `daily_*` stats; raw attempts expire after
45 days. See `docs/player-data-plan.md`.

## Endpoints

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/health` | Server and database status: 200, or 503 when the database is away. For Docker, Coolify and uptime monitors |
| POST | `/api/auth/google` | Body `{ "credential": "<Google ID token>" }`; creates or updates the user and sets the session cookie |
| GET | `/api/auth/me` | Current user (with `admin: true` for an address in `ADMIN_EMAILS`), or 401 |
| POST | `/api/auth/logout` | Clears the session cookie |
| GET | `/api/me/profile` | The signed-in player's saved progress: `{ profile }`, null before the first sync |
| PUT | `/api/me/profile` | Body `{ "user": "<account id>", "profile": {…} }`; merges this device's progress into the account's, keeping the best of both, and returns the result. 409 when another account is signed in, 503 when busy (try again) |
| POST | `/api/events` | Play telemetry batch from the site (`src/lib/telemetry`); anyone, rate-limited |
| GET | `/api/ratings` | Every game's average rating and number of ratings, plus the signed-in player's own ratings |
| PUT | `/api/ratings/:game` | Body `{ "stars": 1-5 }`; sets the signed-in player's rating and returns the new average; 401 signed out |
| GET | `/api/home-layout` | The home page's rows, set on /developer#order: `{ layout: { categories, unplaced, hidden }, updatedAt }`; `layout` is null while the site's own `src/games/categories.json` is in use |
| PUT | `/api/home-layout` | Body `{ categories: [{ id, title, label?, icon, color, games: [slugs] }], unplaced: [slugs], hidden: [slugs] }`; replaces the whole layout; admins only. The site keeps the layout for up to an hour, and the dashboard refreshes it right after a save |
| DELETE | `/api/home-layout` | Back to the site's own categories; admins only |
| GET | `/api/leaderboard?board=&period=&game=&limit=` | Top players, and `you` with the signed-in player's own rank. `board`: `week` (default), `month`, `all`, `day`, `streak`, or `game` with a `game` slug; `period`, for `streak` and `game`: `day`, `week`, `month` or `all`; `limit` up to 100, 50 by default |
| GET | `/api/players/:id` | A player's public profile and ranks; 404 for a hidden player. Admins also see the account and hidden players, and can open a guest by browser id: a profile put together from recorded play (`src/lib/guest.js`) |
| PUT | `/api/players/:id/hidden` | Body `{ "hidden": true }`; hides a player from every leaderboard, or shows them again; admins only |
| GET | `/api/bench?anonId=` | Mind Meter: per brain test how everyone's bests spread, the top ten, and this player's best and rank |
| POST | `/api/bench` | Body `{ anonId, test, score }`; keeps the player's best. Anyone, rate-limited; scores from local pages are not stored |
| POST | `/api/rooms/ticket` | A pass for the live connection of games with friends, good for two minutes, and the signed-in player's first name. Anyone, rate-limited |
| GET | `/api/feedback?kind=&before=` | Approved messages with replies, newest first, 20 at a time (`before` is the last id), plus the signed-in player's own |
| POST | `/api/feedback` | Body `{ kind, message, game? }`; `kind`: `suggestion`, `bug`, `feedback`, `game-idea` or `other`; 10 to 2000 characters. 429 after 10 messages a day from one address |
| GET | `/api/feedback/admin?status=pending\|approved\|all&kind=&before=` | Every message with the sender's email, and how many wait; admins only |
| PATCH | `/api/feedback/admin/:id` | Body `{ approved?, reply? }`; approves or hides a message, sets its reply or removes it with `""`; admins only |
| DELETE | `/api/feedback/admin/:id` | Deletes a message for good; admins only |
| GET | `/api/admin/me` | The signed-in admin; 401 signed out, 403 not in `ADMIN_EMAILS` |
| GET | `/api/admin/overview?days=1\|7\|30\|90&tz=` | Headline numbers vs the period before, daily trend, play times by hour, retention |
| GET | `/api/admin/games?days=` | One row per game: players, opens, clears, clear / quit / hint rates, return rate, liking |
| GET | `/api/admin/games/:slug?days=` | One game: daily trend, per-level funnel, times, moves, stars, fail reasons, scores |
| GET | `/api/admin/games/:slug/levels/:level` | All-time time and moves distribution for one level |
| GET | `/api/admin/players?days=&q=` | Top 200 players by play time; search by name, email or player id |
| GET | `/api/admin/players/:id` | One player, by account id or browser id: days played, games, last 50 attempts |
| GET | `/api/admin/live` | Playing now, attempts per minute, latest attempts |
| GET | `/api/admin/health` | Database size against 512 MB, rows per collection, roll-up status |

`/api/public-config` (GET, only outside production) gives the sign-in test page in `public/` its Google client id.
`test/docs.test.js` fails when an address is missing here or on the developer page's site map.

All `/api/admin/*` routes need a signed-in user whose email is in `ADMIN_EMAILS`. The site shows them on `/developer`.

Call these from the website with `fetch(url, { credentials: "include" })`.

## Games with friends

Rooms run over Socket.IO at `/api/live` (`src/rooms/`), WebSocket only, for the origins in `CORS_ORIGINS`. The server plays the game and the
pages show it. Rooms are saved in the `onlinerooms` collection, so they outlive a deploy, and go away two hours after the last move. Finished games
are counted in `onlinematches`. Run one copy of the server. How to connect a game: `../docs/multiplayer.md`.

## One player per account

Every browser has its own random id, so one person can be several browsers. When a browser signs in, the play it
recorded as a guest is linked to the account (`src/lib/link.js`), its progress is merged into the account's profile
keeping the best of both (`src/lib/profile.js`), and play on it while signed out later still counts for that account.
The dashboard counts an account once, with all its browsers added up; a guest is a browser that never signed in.
The nightly job links anything that was missed, and runs once when the server starts.

Only guest progress is merged. When another account signs in on the same browser, the site puts the previous player's
saves aside until they sign in there again (`src/lib/player/save-owner.ts`). A sync names the account it is for, and
`PUT /api/me/profile` answers 409 when that is not the one signed in.

Results come from the player's own browser, so a profile can be made up. The server cannot prove play, but it keeps the
impossible out (`src/lib/profile.js`): scores above `BEST_MAX` (`src/games.js`) are dropped, an account adds at most 1,000
levels at once and then one each 20 seconds, and first clears that come faster than anyone plays do not count for a day,
week or month. Such a player is marked, listed under Players on `/developer`, and can be hidden from the leaderboards on
their profile page. A multiplayer result must never come through a profile.

## Testing is never stored

Play on localhost, the local network (192.168.x, 10.x, *.local), a `next dev` server, or with developer mode on
(all levels unlocked at `/developer`) is testing. The site sends nothing from there (`src/lib/testing.ts`: our
own analytics, PostHog and Google Analytics alike), and `POST /api/events` drops any batch from a local page or
tagged as developer play. So the dashboard only ever shows real players. The tests use their own made-up players
(`test/helpers/demo-players.js`) in a throwaway in-memory database.

## Google client settings

Create a "Web application" OAuth client. Under **Authorized JavaScript origins** add `http://localhost`,
`http://localhost:4000`, `http://localhost:3000` and `https://oolo.live`. No redirect URI or client secret is needed.

## Deploying

Set `NODE_ENV=production`, put the API on a subdomain of the site (so the cookie is same-site), and set
`CORS_ORIGINS` to the site's address. Add the server's IP to the Atlas network access list.
