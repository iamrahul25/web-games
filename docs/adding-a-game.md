# Adding a game

Everything a new game plugs into, in the order that works. Written while Lumo Leap, Fuseline, Full Send Racing and Pen Fight were added.

Should friends play it together, each on their own device? That comes after this guide, in [multiplayer.md](multiplayer.md).

`npm run check:wiring -- <slug>` tells you what is still missing at any point.

## The short version

1. Put the game in `public/<slug>/` and connect it to the site (`GS.level`, `GS.win`, `GS.score`; [part 1](#1-the-game-itself)).
2. Write its texts in one file and run `npm run new:game -- my-game.mjs`. That makes the game's file on the site and fills in all the lists ([part 2](#2-the-texts-and-lists)).
3. Draw the icon and the card scene, and record the clip ([part 3](#3-the-pictures)).
4. Write `scripts/check-<slug>.mjs` ([part 4](#4-the-games-own-check)).
5. Try it on a computer and a phone size with `npm run look`, then run the checks and commit ([part 5](#5-before-the-commit)).
6. When it is meant to go out: `npm run publish:game -- <slug>`, commit and push ([part 6](#6-going-live)).

**Until step 6 the game is a draft.** `npm run dev` shows it everywhere, like a live game. The live site doesn't: its pages, its folder in
`public/`, its icon and its clip all answer "not found", so a draft can be committed and pushed. It is not a secret, though: the code is on
GitHub, and the draft's texts are inside the site's scripts.

Pick the **slug** first: small letters, digits and hyphens. It is the address, the folder, the save key and the name in the database, so
it can't change later. Check that the name isn't another company's game.

## 1. The game itself

Everything in `public/` can be opened by anyone once it is pushed, also a game that no page links to. So do step 2 before the first
commit; `check:wiring`, and with it the build, refuses a folder that belongs to no game.

A standalone page in `public/<slug>/index.html`, plain HTML and JavaScript, no build step needed. The site shows it in a frame at
`/game/<slug>/play`, and makes the guide page at `/game/<slug>`. (Six old games are React apps in `src/games/<slug>/` with a play page of their
own; new games don't need that.)

- **Load the shell before the game's own scripts**: `<script src="/shared/gshell.js"></script>`. It gives the game `GS`.
- **Switching to another app wipes the graphics memory on phones.** The shell copies every 2D canvas when the player leaves and paints it
  back, also the ones used as 3D textures. WebGL is the game's own job: answer `webglcontextlost` with `preventDefault()` and build
  everything again on `webglcontextrestored`, without reloading the page (three.js does it by itself, except for what was rendered into a
  texture once, such as `scene.environment`). A kept `createPattern` is lost too: make it again on the canvas's `contextrestored`. To try it, lose the memory in the middle of a round: `Browser.crashGpuProcess` over Chrome's debugging port.
- **No links to other sites**: fonts, libraries and pictures all go in the folder. Use only the parts of a library the game needs
  (`public/lumo-leap/three.min.js` is an esbuild bundle of the classes that game uses).
- **Take out what a game of its own has**: service worker, web app manifest, "are you sure you want to leave" prompts, analytics,
  a page title with another brand.
- **A game with a build** (TypeScript, many modules) keeps its source in `games-src/<slug>/`, and a `build:<slug>` script writes
  `public/<slug>/`. Commit both. With an entry `src/main.js` that needs nothing special, `scripts/build-game.mjs` is that script (`public/dead-on-delivery/`).
- **A game that needs a wide screen** gets `sideways: true` in its entry. On a phone or tablet held upright, the site then turns the game's frame, so the player
  only turns the device; the game sees an ordinary wide window (about 724 × 390 on a phone, 326 high once the phone itself has turned) and needs no code or
  "turn your phone" notice of its own. The full-screen button also turns the screen where the browser allows it (Android). Leave the setting out for a game that
  plays well upright. Where a list scrolls inside a turned game, don't narrow `touch-action` to one direction: that is not turned with it.
- **Write for everyone**: American spelling in the texts, readable at 390 × 780, playable by touch and by keyboard, and no sound before the first tap.
  The site gives the game the keyboard when it opens, so listen for keys on `window` or `document` and don't wait for a click.

### Tell the site what happens

| Call | When | What the site does with it |
|---|---|---|
| `GS.level(n)` | A level starts or restarts (from 1). An endless game: `GS.level(1)` at the start of every run | Counts attempts and play time |
| `GS.win(stars, { ms, moves })` | The level is solved, with 1 to 3 stars | Saves stars, streak, leaderboard |
| `GS.fail(reason)` | The try ended without a win | Counts the try |
| `GS.score(n)` | An endless run is over | Best score, leaderboard, streak, and points once a day |
| `GS.done()` | A whole run of a level game is over and cleared no level, after `GS.fail`. Only for games where most runs end that way (Patchlands) | Streak, and points once a day |
| `GS.watch(true / false)` | The player only watches a bot / is back | Nothing counts while it is on |
| `GS.board(fn, 5)` | An endless run is over, right after `GS.score` | Sends the game's all-time leaderboard for the end screen, with this run already in its place, and again when the player signs in. `GS.board(null)` when the next run starts |
| `GS.best(fn)` | A run of an endless game starts | Sends the player's best score from any device |
| `GS.openBoard()` | A button on the end screen | Opens the leaderboard popup, where a guest can sign in |

`public/jelly-stack/end.js` is an end screen with a leaderboard. Names on it are written by players: show them with `textContent`, never as HTML.

A game is one of two kinds:

- **Levels**: `levels: 12` in its file, and `GS.win`. Difficulties count as levels too: Kettle Corps and Fuseline are `levels: 5`, one for each
  bot strength.
- **Endless**: no `levels`, and `GS.score`.

A game with both is a level game: say `GS.level(0)` when an endless run, a practice round or a two-player match starts, and `GS.score(n)` when the endless
run ends. Keep its best as `endless` in the save and give the game `best: "endless"` ([part 2](#2-the-texts-and-lists)).

What a level is depends on the game: bot strengths (Fuseline), tracks (Full Send Racing), the first fifty rungs of a ladder (Pen Fight). Two things have to
hold: a level never changes its number, so new ones go at the end, and every open level can be **played again**, or its missing stars can never be won.

### The save

Keep it in `localStorage` under **`<slug>-v1`**. The site reads and writes that key.

- A level game keeps `stars` (level number, from 1, to 1–3) and `unlocked`. The site puts stars from the player's account into the same save
  while the game may be open, so **merge** `stars` with what is stored before you save. Don't overwrite it.
- An endless game keeps its best there, and `best` in its entry says where to find it (part 2).
- Leave out a "reset everything" button, or make it clear that a signed-in player's account brings the progress back.

### Coins, unlocks and choices in the player's account

Stars and best scores follow the account without any work. For anything else, use `GS.sync("<slug>")`: `get()` reads, `put(form)` merges in, `on(fn)`
is called when the account's copy arrives. The form is made so that playing on two devices never loses anything:

| Part | For | How two devices merge |
|---|---|---|
| `max: { key: number }` | What only goes up: bests, XP, upgrade levels | The higher |
| `has: ["key"]` | Bought or unlocked | Both lists |
| `cnt: { copy: { e, s } }` | Balances. Keep what this device ever **earned** and **spent**, under a random id for this copy of the save | Per copy, the higher; the balance is the sum of earned minus spent |
| `pick: { at, v: { key: value } }` | Choices: outfit, scene | The newer |

Limits, enforced by the server: keys match `[A-Za-z0-9_.:-]{1,48}`; 400 `max`, 400 `has`, 60 `pick`; 40 copies with ids of 6 to 40 characters and 12
counters each; texts in `pick` up to 48 characters, numbers rounded. Things that trip people up:

- Never put a raw balance in `max`: spending would come back.
- Never make a key per day: they pile up. A daily streak fits in one number, `day * 1000 + streak`.
- A record where lower is better (a lap time) goes into `max` turned around: `600000 - ms`.
- A new device must not send its starting choices as the newest ones. Leave `pick` out until the player has chosen something.
- XP that starts from zero at every level can't go into a counter as it is. Count all XP ever earned, and work out the level from it.
- After `put`, read the merged copy back into the game, so two devices agree.

**`public/shared/account.js` does all of this for a game written as modules**: `openSave({ slug, fresh, levels, purses, adds, tops, lists, picks })` keeps the
save and the account's form. Say which fields are balances, totals, records, purchases and choices, and it counts, merges and repairs. `public/potshot/js/save.js`
is a small example. Load `gshell.js` before it. `checkSave()` in `scripts/save-check.mjs` tests a save made with it; the game's own check calls it (`scripts/check-potshot.mjs`).

Without modules, `public/pen-fight/js/save.js` is a complete example for a level game with a shop, `public/lumo-leap/store.js` for an endless game.

### A way in for tests

Expose the game only when asked, for example `#test` in the address adds `window.lumo`. The clip, the check and you will all need it. A bot that can
play is worth writing: it makes the clip, and it proves the game can be won.

## 2. The texts and lists

Write one file (keep it outside the repo) and run `npm run new:game -- path/to/my-game.mjs`:

```js
export default {
  slug: "my-game", title: "My Game", tagline: "One short, playful line.",
  description: "Two to four sentences for the card's hover and the guide page.",
  tags: ["Arcade", "3D"],                                  // reuse tags other games have: they group the games on /games
  categories: ["arcade"],                                  // its row on the home page, one is best: an id from src/games/categories.json
  accent: "from-emerald-300 via-orange-400 to-indigo-800", // Tailwind gradient of the card
  levels: 12,                                              // leave out for an endless game
  bestMax: 1_000_000,                                      // with `best`: a score far above any real run. The server takes no higher one
  best: "best",                                            // where the save keeps the best score: "best", or "stats.*.score" for the highest of several
  page: {
    heading: "My Game: the what-it-is game",               // 25 to 64 characters
    title: "My Game: Free What People Search For Online",  // up to about 60: longer is cut off in Google
    description: "Play My Game free in your browser: ...", // up to about 280; the first 155 show in Google
    short: "One line, up to about 90 characters.",
    summary: "One sentence that says what kind of game it is.",
    genre: ["Arcade"], keywords: ["my game", "what people type into a search"],
  },
  howTo: ["Four to six steps, touch and keyboard."],
  faq: [{ q: "Is My Game free?", a: "Yes. ..." }],         // four or five
  share: { alt: "What the picture shows", title: "My Game", subtitle: "The tagline.", badge: "Free arcade game" },
  seo: { kind: "3D arcade game", intro: ["Two paragraphs."], features: ["Six to eight."], tips: ["Five or six."], faq: [["Question?", "Answer."]] },
  guide: ["How to get better at My Game", "Two paragraphs of real advice."],
  search: "words players may type into the search box, also names of similar games",
  readme: "- **My Game** (`/game/my-game`): what it is, where its files are, how to test it.",
  check: "node scripts/check-my-game.mjs",                 // only if the check isn't this one
};
```

That makes **`src/games/entries/my-game.ts`**, the one file with everything the site and the backend know about the game. From then on, change
that file. What its parts are is explained in `src/games/types.ts`:

| Part | What is in it |
|---|---|
| `added` | Its place in the list: the highest number is the newest game and comes first |
| `game` | What cards, lists and the search need: name, tagline, tags, `levels`, where the save keeps its best score, and `status`, which starts as `"draft"` |
| `page` | Guide page: titles, how to play, FAQ, share image texts |
| `seo` | About, features, tips and more FAQ on the guide page |
| `guide` | The longer how-to-get-better text |
| `search` | Extra words for the search box. Players never see them, so other games' names go **here and nowhere else** |
| `bestMax` | For a best score: the highest one the server takes, far above any real run (1,000,000 unless you say so: change it when real scores can come near) |

`npm run gen:games` makes every list from these files: `src/games/generated/`, the card scenes in `src/components/home/previews.ts`, and
`backend/src/games.js`, **the database's list**. Anything from a game that isn't there is dropped, and so are scores above `bestMax`. Run it after a change
to `added`, `levels` or `bestMax`, and when a card scene is new. `npm run check:games`, and with it the build, fails when a list is out of date.
Never edit those lists by hand.

Three things are kept outside the file, and `new:game` writes them too:

| File | What is in it |
|---|---|
| `src/games/categories.json` | The original rows of the home page: which games each has, in which order. A new game goes to the front of "New" and third in its categories; `publish:game` takes the oldest one out of "New" |
| `package.json` | `check:<slug>` |
| `README.md` | What a developer should know |

The page counts in the README and `docs/site-flow.mmd` change when the game goes live (`publish:game` runs `npm run gen:sitemap`).

**After a change to the texts, the visual guide or its drawings of a live game, run `npm run gen:page-dates`.** It gives the changed pages today's
date in `sitemap.xml`, so Google knows what to read again. The build fails when it was forgotten. For a typo, add `-- --keep`: the date stays.

Only facts in the texts: count the levels and the characters in the code before you write them down.

There is nothing to add to the database itself. Scores, ratings and progress of a new slug start by themselves once the backend with the new list is live.
**Site and backend are both deployed by a push to `main`.**

### The visual guide page

A game gets the guide page with icons and drawings through a file in `src/games/rich-guides/`, listed in its `index.ts`; without one it has a plain
page. It gives an icon to every step, feature and tip (names are in `components/game/guide/icons.tsx`), the ways to play, and if the game has things
worth showing, a `world` of drawings. Those are `<symbol>`s in `public/<slug>/guide-art.svg`, in plain colours: gradients don't show there. Use the
names and numbers from the game's own code. `npm run check:guides` finds missing icons, wrong counts and dead links. Change a text's list and its
icons together.

### The home page's rows

Admins arrange the rows on `/developer#order`: drag games and categories, or tick games and pick a category. The eye on a game hides it
on the home page only: it keeps its place there, its own page, and its place under All games and in search. What is saved there is in the database
and shows on the site straight away. `src/games/categories.json` is the original: it is used until something is saved there, and by "Use the original order".
When the API can't be reached, the site shows `src/games/home-saved.json`, a copy of what was saved. Every deployment makes a fresh one by itself;
`npm run copy:home-order` does it by hand. A new game is put into the saved rows by itself, at the places the file gives it, so it still has to be in `categories.json` (`src/games/categories.ts` does it).

In `categories.json`, categories go from top to bottom and games from left to right, in the order of the
file. To move a game, move its slug; to add a category, copy a block and give it an `id` of its own, an `icon` (a symbol
from `src/components/home/CategoryIcon.tsx`, or a game's slug) and a `color`. Every row shows all its games until the player collapses it: then it is one
line to slide, so the first games of a list are the ones that are always seen. Give each game one category, the one a
player would look in first, so that only Trending, New and Online repeat games. Online fills itself with every game that has rooms
(`online` in its entry); admins can move the row and order its games. "2 Player" needs two
people on one device, "3D" a 3D scene, "Endless" a run without an end and a best score, "Relaxing" no clock. `npm run check:categories` finds mistakes, and with a slug it lists the categories that game is in.

## 3. The pictures

- **Icon**: `public/icons/<slug>.svg`, 64 × 64, a rounded square with radius 15, one clear shape. Look at it at 32 px. Use it as the page's icon as well.
- **Card scene**: `src/components/<Name>Preview.tsx`, named after the slug (`pen-fight` → `PenFightPreview.tsx`), then `npm run gen:games`. An SVG of 260 × 200 with SMIL animation that loops without a jump: give everything
  the same `dur`. Shown with "Card animations: Animation" and for players who want less motion, so the first frame must look good standing still.
- **Clip** (the card's normal picture): a looping recording of the real game, `public/cards/gameplay/<slug>.webp`.
  1. Add a recipe to `scripts/gameplay-clips.mjs` and its name to `FIXED`. The fields are explained in `scripts/game-recorder.mjs`: `url`, `save` (what is in
     localStorage), `ready`, `canvas` (record only that canvas, which leaves out the buttons), `setup: play(...)`, `good` (must be true at the end).
     A game with several canvases leaves `canvas` out and hides its buttons with `css`; use `visibility: hidden` if the game measures them.
     Set the scene up yourself instead of waiting for luck (put the rivals right ahead, or use the game's own physics to find a flick that wins), and give
     every loop that waits an end: a `good` that is never true records eight times before it gives up.
  2. With the site running: `npm run gen:gameplay-videos -- <slug>`. It needs Chrome and ffmpeg, and also writes the version map
     `src/components/home/gameplay-videos.ts`.
  3. Look at it. It should show the best part of the game at once, with no texts or scores, which can't be read at that size.
  - Aim for 300 KB. A moving background goes over that: use `fps: 12` and `length: 4`. Nothing on the site is above 860 KB.
  - A hand-made recording also works: `npm run gen:gameplay-videos -- "C:/folder/with/<slug>.mp4"` (the folder, not the file).

## 4. The game's own check

`scripts/check-<slug>.mjs`, run by `npm run check:<slug>`, without a browser. It should prove what matters and finish in about a minute:

- Every level can be won, or an endless run never reaches a dead end.
- The difficulties are in the right order when bots play them.
- The save: buying, merging two devices, and an old or broken save.

Keep the rules of the game apart from the drawing, so Node can load them. If the project came with tests, bring them along. Run parts that don't depend on
each other side by side, as `scripts/check-pen-fight.mjs` does; its `save` part (two devices, a broken save, the server's limits) can be copied for a new game.

## 5. Before the commit

Try it in the site's frame, not only as a page of its own:

```
npm run look -- C:/tmp/g game/<slug>/play 1280x760 @4000 !home "#key Enter" @2000 !play
npm run look -- C:/tmp/p game/<slug>/play 390x780m @4000 !home "#tap 195 600" @2000 !play
```

Look at every picture, play one run to its end, and see that the end reached the site (the streak goes up, the stars or the best show on `/profile`). Look at the guide page
and the card on `/games` too. Refused connections to `localhost:4000` only mean that no local API is running.

Then:

```
npm run check:<slug>
npm run check:wiring -- <slug>
npm run check:sitemap
npx tsc --noEmit -p .
npx eslint src scripts public/<slug>
npm --prefix backend test
npm run build
```

One commit per game. `check:wiring` without a name only lists what a draft still needs, so an unfinished draft doesn't stop anyone else's push.

## 6. Going live

```
npm run publish:game -- <slug>
npm run check
```

The first command refuses while something is missing. Then it sets the game to `"live"`, makes room in "New" and updates the page counts and the dates in `sitemap.xml`. Commit
that, and the next push to `main` puts the game on the site.

By ear and on a real phone is still worth a try after that:
neither can be tested here.
