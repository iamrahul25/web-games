# Playing with friends online

How a game gets rooms: one player makes a room, sends the link, the friends open it, and everyone plays on their own device. No account is needed.
All games share one system. A new game brings its rules and its board; it never needs its own server, lobby or invitation.

Online now: every game listed in `backend/src/rooms/games/index.js`.

## Which games fit

- **Turn by turn** (board, card and guessing games): yes. This is what the system is made for.
- **Both at the same time, now and then** (choosing in secret, placing ships): yes, `turn` may name several players.
- **Fast action** (racing, fighting, ball games): no. Those need many updates each second and movement that is guessed ahead. Don't build one on this.

The rules must run in Node without a browser and be kept apart from the drawing. If they aren't, do that first, as a change of its own.

## How it works

| Part | Where | What it does |
|---|---|---|
| Rooms | `backend/src/rooms/rooms.js` | Codes, seats, turns, clocks, bots that stand in, coming back. Knows no game |
| A game's server part | `backend/src/rooms/games/<slug>.js` | Turns the game's rules into moves and steps |
| The rules | `backend/src/rooms/rules/<slug>/` | A copy of the game's own files, made by `npm run gen:games`. Never edit it |
| The connection | `backend/src/rooms/live.js` | Socket.IO at `/api/live`: who may connect, limits, messages |
| Keeping rooms | `backend/src/rooms/store.js` | Rooms are saved in MongoDB, so a game goes on after a deploy or a crash |
| The page | `public/shared/online.js`, `online.css` | Invitation, waiting room, connection, the order of steps |

**The server decides.** A page sends what its player wants to do. The server checks it with the rules, throws the dice itself, and sends every
player the step that came out of it. So nobody can cheat by changing the page, and all boards stay the same.

What happens without any work in the game:

- A lost connection comes back by itself and carries on where it was. After 60 seconds a bot plays for that player until they return.
- A player who lets the time run out twice in a row is played by a bot until they touch the game again.
- Someone who leaves is replaced by a bot for good. When no person is left, the room closes.
- Two tabs of one browser are two players. A reload keeps the seat.
- When the host leaves, another player becomes the host. After a game the host can start the next one in the same room.
- Playing online gives no stars, coins or leaderboard points: two friends could hand them to each other.

## Connecting a game

### 1. The rules

In `src/games/entries/<slug>.ts`, name the files the server needs, seen from `public/<slug>/`, then run `npm run gen:games`:

```ts
export const online = { rules: ["engine.js"] };
```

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
| `auto(g, who, random)` | A move for a bot, and for a person whose time is up. It must always be allowed |
| `view(g, who)` | The game as this player may see it |
| `seen(g, step, who)` | Only with secrets: the step as this player may see it |
| `over(g)` | `null`, or each chair's place: 0 won, equal numbers are a tie |
| `pause(step)` | About how long the step takes on the screens, in ms. The next player's clock starts after it |
| `time(g)` | Time for a move, in ms |
| `intro` | Time for the opening, in ms |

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
- Don't pause online when the tab is hidden or a popup is open. The others are waiting.

### 4. The texts

In the game's entry: the tag "Multiplayer", the FAQ about playing with friends, the features and the search words.

## Testing

1. **Server:** add the game to the tests in `backend/test/rooms-play.test.js` (whole games, wrong moves, secrets), then
   `npm run check -- backend`.
2. **Pages:** start the site (`npm run dev`) and the local backend (`npm run dev:local --prefix backend`), add the game to `PLAY` in `scripts/look-online.mjs`, then

   ```
   npm run look:online -- C:/tmp/ludo ludo 2 1280x760,390x780m
   npm run look:online -- C:/tmp/ludo ludo 4 844x390m
   ```

   It opens a browser for every player, plays a whole game by clicking, and compares the ends. Look at the pictures.
3. **By hand:** reload in the middle of a game; leave and look at the other screen; turn the internet off for a moment; open the link in a game that has
   started; play a second game in the same room; let the time run out; open the site's own popup during the other player's turn.

## Going live

- The backend and the site go out together with a push to `main`. For a few minutes one of them is older. A change that old pages can't
  understand needs a higher `VERSION` in `public/shared/online.js` and `backend/src/rooms/live.js`: old pages are then asked to load again.
- Pages connect straight to `https://oolo.cloud/api/live`. Vercel can't pass on a connection that stays open. Cloudflare and Coolify have to let WebSockets through.
- Rooms live in one server's memory. **Run one copy of the backend.** Two at once for a moment, as during a deploy, is fine: a room is handed over.
  More copies all the time would need Socket.IO's Redis adapter and a way to send a room's players to the same copy.
- No new settings are needed. The addresses allowed to connect are those in `CORS_ORIGINS`.
