# Fix list

Everything the review of 24 December 2026 found, from most to least critical. We work from the top, one at a time.

> The GitHub repo is public. This file was kept out of it until the fixes for 1 and 4 were live (24 December). Keep a new
> security hole out of here until its fix is live.

**How to mark progress:** change the box in the checklist and add the date and commit, for example
`- [x] **1.** Leaderboard hole (25 Dec, abc1234)`. An item is done when its "Done when" line is true.

- `[ ]` open
- `[~]` started
- `[x]` done
- `[-]` decided not to do
- `[>]` postponed

## Checklist

**Critical**
- [x] **1.** [Anyone signed in can take first place on the leaderboard](#1-anyone-signed-in-can-take-first-place-on-the-leaderboard) (done 24 Dec, e9cf658, live)

**High**
- [x] **2.** [Scores can be faked](#2-scores-can-be-faked) (done 24 Dec, 2c611dc, live)
- [x] **3.** [Nothing is tested before going live](#3-nothing-is-tested-before-going-live) (done 24 Dec, 995435f, live)
- [x] **4.** [Rate limits can be bypassed](#4-rate-limits-can-be-bypassed) (done 24 Dec, 55cc8c3, live)
- [>] **5.** [Multiplayer has no foundation](#5-multiplayer-has-no-foundation) (postponed 24 Dec, nothing built yet)
  - [ ] **5a.** Clean shutdown of the backend
  - [ ] **5b.** Seats for remote players
  - [ ] **5c.** Game rooms on the server
  - [ ] **5d.** Sign-in for live connections
  - [ ] **5e.** Reconnecting and leaving
  - [ ] **5f.** Results written by the server
  - [ ] **5g.** Online Ludo
  - [ ] **5h.** Online Pen Fight

**Medium**
- [~] **6.** [Ronin Rush is public but not connected](#6-ronin-rush-is-public-but-not-connected) (connected in 697dc1d, live)
- [x] **7.** ["How to play" doesn't pause the game](#7-how-to-play-doesnt-pause-the-game) (done 24 Dec, 491cf94, live)
- [x] **8.** [The health check hides a database outage](#8-the-health-check-hides-a-database-outage) (done 24 Dec, e2559bb, live)
- [x] **9.** [Security headers are missing](#9-security-headers-are-missing) (done 24 Dec, 166b2bf, live)
- [x] **10.** [Two devices saving at once can lose an update](#10-two-devices-saving-at-once-can-lose-an-update) (done 24 Dec, 5769c44, live)
- [x] **11.** [Very heavy players don't sync when they close the page](#11-very-heavy-players-dont-sync-when-they-close-the-page) (done 24 Dec, 1a1b236, live)
- [x] **12.** [New games have no draft stage](#12-new-games-have-no-draft-stage) (done 24 Dec, a1910b9, live)

**Low**
- [x] **13.** [Lint is too noisy to use](#13-lint-is-too-noisy-to-use) (done 24 Dec, 8a51aef)
- [x] **14.** [`check:buzz` fails on a level that looks fine](#14-checkbuzz-fails-on-a-level-that-looks-fine) (done 24 Dec, 5603f01)
- [x] **15.** [Three checks take about 30 minutes each](#15-three-checks-take-about-30-minutes-each) (done 24 Dec, 2ad897d)
- [x] **16.** [Keys don't reach most games until the first click](#16-keys-dont-reach-most-games-until-the-first-click) (done 24 Dec, acecf29, live)
- [x] **17.** [Lists and rules are repeated per game](#17-lists-and-rules-are-repeated-per-game) (done 24 Dec, de93938, live)
- [x] **18.** [One game's texts are spread over about 12 lists](#18-one-games-texts-are-spread-over-about-12-lists) (done 24 Dec, f2abc52, live)
- [x] **19.** [Stars from the account may be overwritten in an open game](#19-stars-from-the-account-may-be-overwritten-in-an-open-game) (done 24 Dec, c19b01c, live)
- [x] **20.** [The home page order can fall back to the original](#20-the-home-page-order-can-fall-back-to-the-original) (done 24 Dec, 282e50a, live)
- [x] **21.** [The backend README misses some addresses](#21-the-backend-readme-misses-some-addresses) (done 24 Dec, ecb6227, live)
- [x] **22.** [Fuseline's soldier model needs a licence check](#22-fuselines-soldier-model-needs-a-licence-check) (done 25 Dec, e61929e, live)
- [ ] **23.** [Files that could be removed](#23-files-that-could-be-removed)

---

## Critical

### 1. Anyone signed in can take first place on the leaderboard

- **Problem:** the server doesn't check game names strictly enough when it saves a player's progress. Progress for a
  game that doesn't exist can be saved, and it counts for points.
- **Why it matters:** in a test on a throwaway database, one request gave a player 375,000 points and first place on the
  weekly board. A fully completed Ludo gives 375.
- **Where:** `sanitize` in [profile.js](../backend/src/lib/profile.js) (line 39). The same loose kind of lookup is in
  [bench.js](../backend/src/lib/bench.js) (line 31), where I found no way to misuse it.
- **Fix:** accept only names that are really in the game list, in both places. Then look for saved profiles that already
  contain unknown games.
- **Done when:** a new backend test proves that an unknown game is dropped and gives no points, and the fix is live.
- **State:** fixed in e9cf658, with tests. The 9 players on the live leaderboards were checked on 24 December and none
  has a made-up game, so nothing needs cleaning up there. Live since 24 December.

---

## High

### 2. Scores can be faked

- **Problem:** games run in the browser and send their own results. The server only checks that a number is within wide
  limits.
- **Why it matters:** a player who knows how can still reach the top of a board after item 1 is fixed. With single-player
  games this can be made harder, but not impossible.
- **Where:** `PUT /api/me/profile` in [me.js](../backend/src/routes/me.js) and `sanitize` in
  [profile.js](../backend/src/lib/profile.js).
- **Fix:** set a realistic highest score for each game, limit how much progress one sync can add, and make it easy to
  hide a suspicious player. Multiplayer results never use this route (5f).
- **Done when:** impossible scores and impossible jumps are refused, with tests.
- **State:** impossible scores, dates and jumps are refused, and suspicious players are listed for you with a Hide button. A patient cheat can still send believable numbers.

### 3. Nothing is tested before going live

- **Problem:** every push to `main` puts the site and the backend live, with no automatic checks. The site's own account,
  profile and tracking code has almost no tests.
- **Why it matters:** one bad push reaches all players.
- **Where:** there is no `.github/` folder. The untested code is in `src/lib/player/` and `src/lib/telemetry`.
- **Fix:** add a GitHub Actions run with the type-check, lint, backend tests, wiring checks and build. Add one
  `npm run check` command that does the same on your computer. Then have deploys wait for it to pass.
- **Order:** do 13 and 14 first, or the run is red from the start.
- **Done when:** a push that breaks a test doesn't go live.
- **State:** one command, the GitHub run and a check before the site's build are done. The backend waits for the checks only after you make the settings in [going-live.md](going-live.md).

### 4. Rate limits can be bypassed

- **Problem:** the backend believes the visitor address it is given, even when the request didn't come through the site.
- **Why it matters:** of 40 quick requests, 11 were refused normally and none when the address was faked. The daily
  feedback limit works the same way.
- **Where:** [client-key.js](../backend/src/lib/client-key.js).
- **Fix:** trust that address only when the request proves it came through our own site, for example with a secret that
  only the site and the backend know. Count everything else by its real address.
- **Done when:** a test shows that a faked address no longer avoids the limit, and normal visitors still get a limit each.
- **State:** the code is done and tested. After the push it needs one setting from you: the secret in [going-live.md](going-live.md), first in Vercel, then in Coolify. Until then one address can send at most as much as 20 visitors.

### 5. Multiplayer has no foundation

**Postponed on 24 December 2026.** Nothing below is built. The steps are kept for when multiplayer starts.

There is no live connection code yet. Games tagged "Multiplayer" have bots or several people on one device.

| Step | What is needed | Done when |
|---|---|---|
| **5a. Clean shutdown** | [server.js](../backend/src/server.js) stops at once on each deploy. It should finish open requests and tell players to reconnect. | A deploy during a game doesn't lose the game. |
| **5b. Remote seats** | A seat is only "person here" or "bot" in [Ludo](../public/ludo/game.js) and Pen Fight. Add "remote player". | A game can be played with moves that come from outside. |
| **5c. Game rooms** | The server creates rooms, runs the rules, rolls the dice, keeps turn timers and sends the result to everyone. Rooms in memory mean one server only. | Two browsers can finish a test game, and an illegal move is refused. |
| **5d. Sign-in** | The login cookie works only on oolo.live. A direct connection to the backend needs a short-lived ticket. | Only the right player can take a seat. |
| **5e. Reconnecting** | Leaving the page removes the game and would end its connection. Popups and hidden tabs pause it. Players need time to come back, and a bot or a loss if they don't. | Closing and reopening the page continues the same game. |
| **5f. Results** | The server saves who won, never the browser. | A faked result can't reach a leaderboard. |
| **5g. Online Ludo** | The best first game: [its rules](../public/ludo/engine.js) are already separate from the screen and run on a server. | Two to four people can play on their own devices. |
| **5h. Online Pen Fight** | Its [physics](../public/pen-fight/js/physics.js) runs on a server, but [match.js](../public/pen-fight/js/match.js) mixes rules, sound and drawing. Split it first. The server must work out each flick, because browsers can differ slightly. | Both players always see the same result. |

Run the live connections on our own backend. Vercel closes them at its time limit.

---

## Medium

### 6. Ronin Rush is public but not connected

- **Problem:** the game opens at `oolo.live/ronin-rush/index.html`, but the live site has no page or card for it, and it
  doesn't save to the account.
- **State:** commit 697dc1d connects it. The wiring check and its own check pass. It is live since 24 Dec.
- **Left to do:** test leaving the game mid-run (the test of the other 77 games was before this commit), try it on a real
  phone with sound, then push. Another studio has announced a Steam game with the same name, so decide on the name first.
- **Done when:** `oolo.live/game/ronin-rush` works and saves a score.

### 7. "How to play" doesn't pause the game

- **Problem:** the game keeps running behind the popup. Settings does pause it. I saw this in Coil Clash and Skyfin.
- **Why it matters:** a player can lose while reading the rules.
- **Where:** [HowToPlayButton.tsx](../src/components/game/HowToPlayButton.tsx).
- **Fix:** do what [GameLeaderboard.tsx](../src/components/player/GameLeaderboard.tsx) does: pause on open, continue on
  close, and give the keyboard back to the game.
- **Done when:** a running game stands still behind the popup and continues after it.
- **State:** the three popups share one hook that pauses the game, and Stardrop waits behind them too.

### 8. The health check hides a database outage

- **Problem:** `/api/health` always answers "ok", even when the database is disconnected.
- **Why it matters:** Docker and Coolify think the backend is fine while accounts and leaderboards fail.
- **Where:** [app.js](../backend/src/app.js) (line 28).
- **Fix:** answer with an error status when the database is away. Check first how Coolify reacts, so that a short
  database hiccup doesn't cause a restart loop.
- **Done when:** a test shows an error status without a database.
- **State:** it answers 503 without a database. Coolify doesn't restart an unhealthy container, so no loop is possible.

### 9. Security headers are missing

- **Problem:** the site and the backend don't send the usual protective headers. Other sites can put our pages in a frame.
- **Where:** `headers()` in [next.config.ts](../next.config.ts), and [app.js](../backend/src/app.js).
- **Fix:** add `nosniff`, a referrer policy and a rule for who may frame our pages. Our own pages must still be able to
  frame the games. A full content policy is a later step, because it can break sign-in and analytics.
- **Done when:** the headers are live, and games, Google sign-in and analytics still work.
- **State:** the site and the API send them, and all 78 games load. After the push, sign in once with Google and look at PostHog: neither can be fully tested on localhost.

### 10. Two devices saving at once can lose an update

- **Problem:** the server reads the saved profile, merges, then writes it back. If two devices do this at the same
  moment, one write replaces the other.
- **Why it matters:** progress can be missing until that device syncs again.
- **Where:** `PUT /profile` in [me.js](../backend/src/routes/me.js) (lines 45 to 48).
- **Fix:** write only if the profile hasn't changed since it was read, and otherwise try again.
- **Done when:** a test with two saves at once keeps both.
- **State:** a sync writes only when nobody else saved since it read the profile, and otherwise merges again. Four devices at once keep everything.

### 11. Very heavy players don't sync when they close the page

- **Problem:** a save over 60 kB is skipped when the page closes. A profile with every level of every game is about 92 kB.
- **Why it matters:** the last bit of progress reaches the account only on the next visit from the same device.
- **Where:** `flushOnLeave` in [account.ts](../src/lib/player/account.ts) (line 137).
- **Fix:** send only what changed since the last sync.
- **Done when:** a full profile also syncs when the page closes.
- **State:** a closing page sends only what the account doesn't have yet: 718 bytes instead of 61 kB in the test.

### 12. New games have no draft stage

- **Problem:** `npm run new:game` marks a game as live at once. The wiring check also doesn't notice a folder in `public/`
  that isn't in the game list, which is how Ronin Rush went public early (6).
- **Where:** [new-game.mjs](../scripts/new-game.mjs), [check-wiring.mjs](../scripts/check-wiring.mjs) and
  [adding-a-game.md](adding-a-game.md).
- **Fix:** add a draft state that shows on your computer but not on the live site. Make the wiring check report unknown
  folders. Describe both in the guide.
- **Done when:** a new game can be tested in the real site on your computer without going public.
- **State:** new games are drafts that only npm run dev shows, publish:game makes them live, and the build refuses a game folder that is not in the list.

---

## Low

### 13. Lint is too noisy to use

- **Problem:** `three.min.js` files cause 160 of the 170 errors and most of the 10,871 warnings. The other 10 are in Neon
  Link and Oak & Ivory, probably false alarms from functions whose names start with `use`.
- **Where:** [eslint.config.mjs](../eslint.config.mjs).
- **Fix:** ignore bundled files, and turn off the React rules for the plain games in `public/`.
- **Done when:** `npm run lint` has no errors.

### 14. `check:buzz` fails on a level that looks fine

- **Problem:** level 20, "Rolling Stones", wins 14 of 16 runs and needs 90%. With 48 runs it wins 46 and passes.
- **Where:** [check-buzz-off.mjs](../scripts/check-buzz-off.mjs) (line 16).
- **Fix:** use more runs, at least for levels close to the limit.
- **Done when:** the check passes every time without a lower limit.
- **State:** level 20 only needed more runs. The larger sample showed a real problem in level 29: its hint line worked 82% of the time. It has a new line that won 798 of 800 runs.

### 15. Three checks take about 30 minutes each

- **Problem:** Fickle Floor, Deedhaven and Moon Market took 27 to 32 minutes each on a busy computer. All three pass.
  Fickle Floor spends over 7 minutes on level 35 alone.
- **Fix:** run their levels or games side by side, and add a short version for every push.
- **Done when:** the short versions take about a minute.
- **State:** the parts run side by side, and `npm run check` uses short versions of 10 to 50 seconds.

### 16. Keys don't reach most games until the first click

- **Problem:** right after opening, only 15 of 71 framed games took keys. Many need a click on Start anyway. The code that
  gives a game the keyboard can also pick the wrong frame, such as Google's sign-in.
- **Where:** `focusGame` in [Immersive.tsx](../src/components/game/Immersive.tsx) (line 7).
- **Fix:** use `gameFrame` from [freeze.ts](../src/components/game/freeze.ts) and focus the game once it has loaded.
- **Done when:** keys work right after opening a keyboard game.
- **State:** all 72 framed games take keys as soon as they open, and immersive mode no longer picks the wrong frame.

### 17. Lists and rules are repeated per game

- **Problem:** the list of React games is written out in four files, and special cases for single games sit in shared code.
- **Where:** [game-saves.ts](../src/lib/player/game-saves.ts), [resume.ts](../src/lib/resume.ts),
  [site-map.ts](../src/app/developer/site-map.ts), [check-wiring.mjs](../scripts/check-wiring.mjs) and the Orbital Pinball
  rule in [leaderboard.js](../backend/src/routes/leaderboard.js) (line 73).
- **Fix:** keep these facts once, with the game's own entry.
- **Done when:** a new game needs no change in shared code.
- **State:** what the site knows about one game is in the game's own entry; shared code asks src/games/saves.ts.

### 18. One game's texts are spread over about 12 lists

- **Problem:** `pages.ts` alone has more than 4,600 lines, and one game's texts are also in `seo.ts`, `guides.ts`,
  `search.ts` and more.
- **Fix:** one file per game, with the lists built from those. This is a large change, so do it after 3.
- **Done when:** adding a game means adding one file, and the site's pages are unchanged.
- **State:** each game is one file in src/games/entries/, and npm run gen:games makes the lists from them. All pages are unchanged.

### 19. Stars from the account may be overwritten in an open game

- **Problem:** if stars arrive from the account while an older level game is open, the game may save its own older copy
  over them. Later syncs should bring them back. **I only read this in the code; it isn't tested.**
- **Where:** [gshell.js](../public/shared/gshell.js) (`GS.sync`) and the older games that don't use it.
- **Fix:** first try it with two devices. If it happens, make those games listen for changes.
- **Done when:** it is shown not to happen, or it is fixed.
- **State:** it did happen, in 37 games; open games now keep the stars that arrive from the account.

### 20. The home page order can fall back to the original

- **Problem:** if the backend can't be reached and the site's server has just started, the home page shows the original
  order instead of the one you saved.
- **Where:** [home-layout.ts](../src/games/home-layout.ts) (line 10).
- **Fix:** copy the saved order into `categories.json` from time to time, or accept it.
- **Done when:** you have decided.
- **State:** without the API the home page shows a copy of the saved rows, which every deployment refreshes.

### 21. The backend README misses some addresses

- **Problem:** the table lacks `/api/leaderboard`, `/api/players`, `/api/bench` and `/api/feedback`, and
  `/api/me/profile` is only in the text.
- **Where:** [backend/README.md](../backend/README.md).
- **Done when:** every address is in the table.
- **State:** every address is in the table, and a test keeps it that way.

### 22. Fuseline's soldier model needs a licence check

- **Problem:** the soldier comes from Mixamo. The game's own notes say to check Adobe's terms before a commercial release,
  and the game is live.
- **Where:** [games-src/fuseline/README.md](../games-src/fuseline/README.md) (line 22).
- **Done when:** the terms are checked and noted there, or the model is replaced.
- **State:** Replaced. The new soldier's body and movements are by Quaternius (CC0, free for any use); the suit, helmet and boots are made by `games-src/fuseline/tools/soldier.mjs`. The old Mixamo files stay in the repository's history, which is public: only making the repository private, or rewriting the history, hides them.

### 23. Files that could be removed

You decide on each one. Nothing is deleted without your yes.

- [ ] `mobile-ui-audit/`: 42 MB of screenshots
- [ ] `demo/`: 34 MB, mostly one video
- [ ] `public/home/cat-*.svg` and `public/home/tile-*.webp`: 20 files that nothing refers to
- [ ] `three.min.js`: seven copies; four are identical, and so are another two. They could share one file.
- [ ] `HOSTINGER_API_TOKEN` in your own `.env`: the site's code doesn't seem to use it. It was never in git.

Keep `design/` (the README links to it) and `features-to-add.txt` (it has open tasks).

---

## Checked and fine

No need to look at these again:

- Leaving a game: all 77 games from before Ronin Rush stop properly, by the logo, Back or another link.
- All live games are connected everywhere (`check:wiring`, `check:categories`, `check:sitemap`).
- Type-check, 72 backend tests, and 51 of 52 game and site checks pass. The exception is 14.
- No passwords or keys were found in the git history.

Still untested: real phones, sound by ear, full screen, and playing while signed in.
