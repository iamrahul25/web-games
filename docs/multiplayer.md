# Playing with friends online

How a game gets rooms: one player makes a room, sends the link, the friends open it, and everyone plays on their own device. No account is needed.
All games share one system. A new game brings its rules and its board; it never needs its own server, lobby or invitation.

Online now: every game listed in `backend/src/rooms/games/index.js`. The home page shows them in its Online category, together with Handset, whose room friends join with their phones.

## Which games fit

- **Turn by turn** (board, card and guessing games): yes. This is what the system is made for.
- **Both at the same time, now and then** (choosing in secret, placing ships): yes, `turn` may name several players.
- **In real time, where a tenth of a second doesn't decide** (steering a spool over a mat): yes, as a match in real time. See its section below.
- **Fast action** (racing side by side, fighting, ball games): no. There everyone must see the same thing at the same moment. Don't build one on this.

The rules must run in Node without a browser and be kept apart from the drawing. If they aren't, do that first, as a change of its own.

## How it works

| Part | Where | What it does |
|---|---|---|
| Rooms | `backend/src/rooms/rooms.js` | Codes, seats, turns, clocks, bots that stand in, coming back. Knows no game |
| A game's server part | `backend/src/rooms/games/<slug>.js` | Turns the game's rules into moves and steps |
| The rules | `backend/src/rooms/rules/<slug>/` | A copy of the game's own files, made by `npm run gen:games`. Never edit it |
| Matches in real time | `backend/src/rooms/clockwork.js` | One clock that moves all of them |
| The connection | `backend/src/rooms/live.js` | Socket.IO at `/api/live`: who may connect, limits, messages |
| Keeping rooms | `backend/src/rooms/store.js` | Rooms are saved in MongoDB, so a game goes on after a deploy or a crash |
| The page | `public/shared/online.js`, `online.css` | Invitation, waiting room, connection, the order of steps |

**The server decides.** A page sends what its player wants to do. The server checks it with the rules, throws the dice itself, and sends every
player the step that came out of it. So nobody can cheat by changing the page, and all boards stay the same.

What happens without any work in the game:

- A lost connection comes back by itself and carries on where it was. After 60 seconds (in real time: at once) a bot plays for that player until they return.
- A player who lets the time run out twice in a row is played by a bot until they touch the game again.
- Someone who leaves is replaced by a bot for good. When no person is left, the room closes.
- A signed-in player's first name is filled in. The site keeps it in `oolo.me.v1` (`src/lib/player/account.ts`); they can choose another one, which is remembered for that account.
- Two tabs of one browser are two players. A reload keeps the seat.
- When the host leaves, another player becomes the host. The host can remove a player from a room of friends. They can't come back to it with
  the same account or internet address, unless somebody who is still in the room has that address too: friends often share one Wi-Fi.
- After a game everyone in the room can press "Play again". The next one starts when all of them have, or 20 seconds after the first two did; the host can start it at once.
  The room counts who won how often.
- The invitation can go out by WhatsApp, with the link and the code.
- When it is a player's turn and they are looking at another tab, the title of the page's tab says so. A phone vibrates.
- Playing online gives no stars, coins or leaderboard points: two friends could hand them to each other.

## Connecting a game

### 1. The rules

In `src/games/entries/<slug>.ts`, name the files the server needs, seen from `public/<slug>/`, then run `npm run gen:games`:

```ts
export const online = { rules: ["engine.js"] };
```

This also puts the game in the home page's Online category; add it to that row in `src/games/categories.json` too, at the place it should have.
The checks fail when the copy is older than the original.

### 2. The server part

Write `backend/src/rooms/games/<slug>.js` and add it to `games/index.js`. `dots-and-boxes.js` is the shortest example. "Who" and "chair" are numbers from 0; people come first, bots after them.

| | |
|---|---|
| `max` | Most players |
| `options(raw)` | The room's settings, cleaned. `raw` comes from a page: never trust it. `bots` is how many bots join |
| `start({ chairs, options, round, random })` | A new game. It must survive `JSON.stringify`: no `Infinity`, classes, `Map` or `Set`. `round` counts the games in this room, to change who starts |
| `turn(g)` | The chairs that have to act now; `[]` when it is over |
| `act(g, who, move, { person, random })` | Plays a move and returns the step, or `null` when it is not allowed. Check everything. After `null`, `g` must be unchanged |
| `auto(g, who, random, late)` | A move for a bot, and for a person whose time is up (`late`). It must always be allowed |
| `view(g, who)` | The game as this player may see it |
| `seen(g, step, who)` | Only with secrets: the step as this player may see it |
| `over(g)` | `null`, or each chair's place: 0 won, equal numbers are a tie |
| `pause(step)` | About how long the step takes on the screens, in ms. The next player's clock starts after it |
| `time(g)` | Time for a move, in ms |
| `intro` | Time for the opening, in ms |
| `more(g, who)` | The player needs longer for this turn, for example to put a trade together (`net.more()` in the page). Return the time they have from now, in ms, or `0` for no. Limit it, or somebody can hold up the game (optional) |
| `looks`, `kinds` | How many avatars there are to choose from, and for each one whether a computer player with it has a `she` or a `he` name (optional) |
| `phrases` | How many lines players can send each other. The page has the words: the server passes on only the number, so nobody can send words of their own (optional) |
| `think(g, random)` | How long a bot takes for this move, in ms, if not always the same (optional) |

**Secrets.** If a player must not know something (cards, ships, mines), `view` and `seen` must leave it out. Hiding it on the page is not enough:
anyone can read what the server sent. Write a test that looks for the secret in the messages. Blind Salvo is the example: `hide()` and `hideShot()` in
`public/blind-salvo/js/pack.js`, and `backend/test/rooms-secrets.test.js`.

### 3. The page

Load `/shared/online.js` after `gshell.js`, add a "Play with friends online" button that calls `net.open()`, and call `Online.game({ ... })`. The top of
`public/shared/online.js` lists everything it takes; `public/ludo/game.js` ("with friends online") is the example.

- The page shows steps, it doesn't decide. Don't roll a die or run a bot there while online.
- `start` must be able to show any moment of a game, not only the first: that is what a reload gets.
- Keep the player's own unfinished game against bots. It has to be there when they leave the room.
- When several players act at the same time, a move can arrive just after another one's and is refused as late. `ask` is then called again: send it again.
- No `GS.win`, stars or coins online. Call `GS.level(0)` in `start`.
- Use the players' names. They come cleaned from the server.
- At boot, don't open the game's own first popup when `net.invited` is true: the invitation opens by itself.
- With `looks`, draw a player with `chair.look`, not with the number of the chair. With `phrases`, send a line with `net.say(number)` and show it in `said`.
- Don't pause online when the tab is hidden or a popup is open. The others are waiting.

### 4. The texts

In the game's entry: the tag "Multiplayer", the FAQ about playing with friends, the features and the search words.

## Open tables: playing without a room

Business Tycoon is the example. "Play online" (`net.quick()` in the page) gives the player a seat at a table with whoever else wants to play.
Nobody has to wait: every few seconds a computer player takes a free seat, with a name from `backend/src/rooms/names.js`, and when the table is
full the game starts. Whoever comes later gets a seat at a table that is filling up or, in the first rounds, takes over a computer player's chair.

The game's server part needs, besides the table above:

| | |
|---|---|
| `quick()` | The settings of such a table. All of them are the same, so that people meet |
| `free(g, i)` | Whether a person may take over chair `i` from a bot now. In a room of friends this also lets a late friend in |
| `early(g)` | Whether strangers may still come in |
| `join(g, i)` | A person sits down on chair `i` |

`start` also gets `people` (a true or false for each chair, in the order they came) and `open: true`.

The page doesn't mark the computer players at such a table, but it must not claim that they are people either: the rules and the FAQ say that they
fill the free seats, the messages to the page have `bot: true`, and results are kept that way. Nothing online counts for leaderboards.

## A match in real time

Patchlands is the example: `backend/src/rooms/games/patchlands.js`, `public/patchlands/world.js` (the rules), `public/patchlands/follow.js` (the page's side).
The match runs on the server, 30 ticks a second, whether anybody does something or not. A page sends only where its player steers to. 15 times a second every
page gets a *frame*: where everyone is, and what changed since the last one. Each page keeps its own copy of the world and applies the changes to it.

In the game's server part, besides `max`, `options`, `start`, `view`, `over` and `time` from above, with `turn: () => []`:

| | |
|---|---|
| `live: { tick, every }` | Marks such a game. `tick`: milliseconds, `every`: ticks to a frame |
| `min` | Fewest people to start, if not 2. With bots and a `join`, one is enough |
| `tick(g, auto)` | One step of the world. `auto(chair)`: a bot steers for this person now |
| `steer(g, chair, seq, value)` | What a page sent. Return `false` for anything that isn't a proper value |
| `frame(g)` | What the pages need to follow. The same for everyone: such a game has no secrets |
| `join(g, chair)` | A friend comes in during the match, on a new chair or one that was left. Leave it out if that can't be |
| `revive(data, random)` | Builds `g` again from what `JSON.stringify` made of it, after a deploy. `g` may be a class with `toJSON` |

In the page, `live(frame, match)` takes the place of `step` and `ask`. What to look after:

- **The copy must never drift.** Send what happened ("this loop closed"), and let both sides work out the cells with the same code. Use only arithmetic that
  is exact in every browser for that: `Math.sin` and its like may differ in the last digit, so send rounded results of those. The check replays minutes of play and
  compares every cell.
- **Your own spool answers at once.** The page draws it where the server will have it after hearing the latest steering (`Follower.ahead`), and glides over small mistakes.
- **The others are drawn a moment in the past**, between two known places. Only the server decides who was hit.
- **Frames build on each other.** `online.js` counts them, and when one is missing it asks for the whole match again. `start` gets that too, so it has to be quick.
- **Send steering again and again**, also when nothing changed (twice a second is enough): after three seconds without any, a bot takes over. Send `null` when a
  menu opens or the page goes to the background, and call `net.sync()` when it comes back.
- **It costs the server.** About 0.3% of a processor and 6 KB a second for each player. `MAX_LIVE` in `rooms.js` limits how many matches run at once.

## Phones as controllers of one screen

Handset works the other way around: the game runs on one big screen, and phones only steer it. It uses the same live connection, but no rooms, rules or
database from above.

- **Joining:** the screen gets a code of four letters from `backend/src/rooms/phones.js` and shows it as a QR code. The phone opens `/handset/CODE`. Up to
  eight phones fit. A phone or a screen that lost its connection has 45 seconds to come back to its place, also after a deploy.
- **The direct way:** a swing can't wait for the trip to the server and back. So the two pages exchange an offer through the server and connect to each
  other (WebRTC, `public/handset/js/wire.js`). Where the network doesn't allow that, everything keeps going through the server, with more delay.
- **The server doesn't read what is said**, it only limits how much. The screen decides everything, so nothing from here may count for a leaderboard
  between players.
- **`GS.act()`** tells the site that somebody is playing although nobody touches this screen. Call it when a phone does something.
- **Trying it:** motion needs https, so a real phone can only be tried on the live site. `backend/test/phones.test.js` tests the joining,
  `npm run check:handset` the sensors with made-up readings. `#relay` in the address of the big screen forces the way through the server.

## Testing

1. **Server:** add the game to the tests in `backend/test/rooms-play.test.js` (whole games, wrong moves, secrets), then
   `npm run check -- backend`.
2. **Pages:** start the site (`npm run dev`) and the local backend (`npm run dev:local --prefix backend`), add the game to `PLAY` in `scripts/look-online.mjs`, then

   ```
   npm run look:online -- C:/tmp/ludo ludo 2 1280x760,390x780m
   npm run look:online -- C:/tmp/ludo ludo 4 844x390m
   ```

   It opens a browser for every player, plays a whole game by clicking, and compares the ends. Look at the pictures.
   A match in real time also needs a check with a slow, uneven connection: `friends()` in `scripts/check-patchlands.mjs` plays whole matches that way.
3. **By hand:** reload in the middle of a game; leave and look at the other screen; turn the internet off for a moment; open the link in a game that has
   started; play a second game in the same room; let the time run out; open the site's own popup during the other player's turn.

## Going live

- The backend and the site go out together with a push to `main`. For a few minutes one of them is older. A change that old pages can't
  understand needs a higher `VERSION` in `public/shared/online.js` and `backend/src/rooms/live.js`: old pages are then asked to load again.
- Pages connect straight to `https://oolo.cloud/api/live`. Vercel can't pass on a connection that stays open. Cloudflare and Coolify have to let WebSockets through.
- Rooms live in one server's memory. **Run one copy of the backend.** Two at once for a moment, as during a deploy, is fine: a room is handed over.
  More copies all the time would need Socket.IO's Redis adapter and a way to send a room's players to the same copy.
- No new settings are needed. The addresses allowed to connect are those in `CORS_ORIGINS`.
