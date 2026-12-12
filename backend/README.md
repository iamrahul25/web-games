# Backend

Node.js (Express) API with MongoDB and Google sign-in.

## Run

1. `npm install`
2. Fill in `.env` (see `.env.example`).
3. `npm run dev`, then open http://localhost:4000 to try signing in.

`npm test` checks the routes, and runs the telemetry pipeline against a throwaway in-memory MongoDB (downloaded on
first run).

A nightly job (00:10 UTC, in the server) rolls each day's attempts into `daily_*` stats; raw attempts expire after
45 days. See `docs/player-data-plan.md`.

## Endpoints

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/api/health` | Server and database status |
| POST | `/api/auth/google` | Body `{ "credential": "<Google ID token>" }`; creates or updates the user and sets the session cookie |
| GET | `/api/auth/me` | Current user, or 401 |
| POST | `/api/auth/logout` | Clears the session cookie |
| POST | `/api/events` | Play telemetry batch from the site (`src/lib/telemetry`); anyone, rate-limited |
| GET | `/api/admin/me` | The signed-in admin; 401 signed out, 403 not in `ADMIN_EMAILS` |
| GET | `/api/admin/overview?days=1\|7\|30\|90&tz=` | Headline numbers vs the period before, daily trend, play times by hour, retention |
| GET | `/api/admin/games?days=` | One row per game: players, opens, clears, clear / quit / hint rates, return rate, liking |
| GET | `/api/admin/games/:slug?days=` | One game: daily trend, per-level funnel, times, moves, stars, fail reasons, scores |
| GET | `/api/admin/games/:slug/levels/:level` | All-time time and moves distribution for one level |
| GET | `/api/admin/players?days=&q=` | Top 200 players by play time; search by name, email or player id |
| GET | `/api/admin/players/:anonId` | One player: days played, games, last 50 attempts |
| GET | `/api/admin/live` | Playing now, attempts per minute, latest attempts |
| GET | `/api/admin/health` | Database size against 512 MB, rows per collection, roll-up status |

All `/api/admin/*` routes need a signed-in user whose email is in `ADMIN_EMAILS`. The site shows them on `/developer`.

Call these from the website with `fetch(url, { credentials: "include" })`.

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
