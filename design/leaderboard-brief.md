# Leaderboard page: design brief

Redesign the leaderboard page of **Oolo Games** (oolo.live), a site of 87 free browser games. Make it look modern, playful and polished, like a real game leaderboard. Everything the page shows is listed below.

**Give me:** one self-contained HTML file with CSS and a little JavaScript, using the sample data below, with working tabs and game picker, in light and dark theme, for phone (375px) and desktop (1280px).

## 1. What the page is for

Players clear levels, earn stars and points, and keep a daily streak. The page shows who is best today, this week, this month and of all time. Only players signed in with Google are ranked. Anyone can view it.

## 2. What is on the page, top to bottom

1. **Site header** (already exists, keep it simple): oolo logo; menu Games, Categories, Trending, Leaderboard (active); search, settings, full screen, install app, profile button.
2. **Hero banner**: small label "Oolo", title "Leaderboard", text "Clear levels, collect stars and keep your streak alive to climb the ranks.", trophy picture.
3. **Sign-in card** (only when signed out): "Get your name on the board". "You already have 1,250 points on this device. Sign in with Google to join; your progress comes with you." Google sign-in button. The points sentence shows only if they have points.
4. **Period tabs**: Today, This week (default), This month, All time. One choice changes all three boards below.
5. **Board 1: All games**, ranked by points.
6. **Board 2: By game**, with a picker of all 87 games (square icon and name each), the chosen game's name, then its ranking.
7. **Board 3: Streaks**, ranked by days played in a row.
8. **Weekly challenge card**: "Oolo Weekly Challenge". "This round runs from Monday 21 December 2026 to Sunday 27 December 2026 (UTC), online at oolo.live." "A free online competition: clear levels in any game on Oolo Games while signed in, earn points and climb this week's leaderboard. A new round starts every Monday (UTC). Every level cleared is worth 50 points, plus 25 for each star. Free to enter." Link: "Pick a game and start scoring →".

You may rearrange the three boards (for example as tabs or columns) if it makes the page better, but all three must stay easy to find.

## 3. What each board shows

| Board | Main number | Small line under the name | How it is ranked |
|---|---|---|---|
| All games | Points, e.g. **8,450 pts** | Levels cleared in total, e.g. 412 levels | Most points in the period |
| By game, games with levels | Stars, e.g. **96 ★** | Levels cleared in that game, e.g. 34 levels | Most stars, then most levels |
| By game, score games | Best score, e.g. **33,820 pts** | Nothing | Best score in one run |
| Streaks | Days, e.g. **12 days** with a flame icon | Personal best, e.g. best 14 | Most days in a row |

**Scoring:** 50 points for each level cleared, plus 25 per star. A level gives 0 to 3 stars, so at most 125 points.

**Text under each board's title, by period:**

| Period | All games | By game (levels) | By game (score) | Streaks |
|---|---|---|---|---|
| Today | Points from levels cleared today. Resets at midnight UTC. | Most stars from levels first cleared today. | Best score ever, from players who played it today. | Most days played in a row, from players active today. |
| This week | Points from levels cleared since Monday (UTC). Resets every week. | Most stars from levels first cleared this week. | Best score ever, from players who played it this week. | Most days played in a row, from players active this week. |
| This month | Points from levels cleared this month. | Most stars from levels first cleared this month. | Best score ever, from players who played it this month. | Most days played in a row, from players active this month. |
| All time | Every point ever earned: 50 for each level cleared plus 25 per star. | Most stars, then most levels cleared. | Best score in one game. | Most days played in a row, ever. |

## 4. What we know about each player

- **Rank.** Ties share a rank: 1, 2, 2, 4.
- **Name**: first name and last initial, e.g. "Maya R". Long names must cut off cleanly.
- **Avatar**: a coloured circle with the first letter of the name. There are no profile photos here.
- **Main number and small line**, as in section 3.
- **"You" tag** and a highlight on the viewer's own entry.
- Also available if useful: total levels cleared, total stars, best streak.

Every player is a link to their profile page.

**We do not have** these, so please don't add them: country or flag, photo, online status, rank change since last week, player level or XP, league, prizes.

## 5. How a board behaves

- Top 3 stand on a podium: 1st in the middle with a crown, 2nd left, 3rd right (gold, silver, bronze).
- Places 4 and 5 are rows below it. A button "Show top 64" opens the rest (100 at most); "Show fewer" closes it.
- If the viewer is further down, their own row always shows at the end with their real rank, e.g. 23.
- At the bottom: "64 players on this board".

**States to design:**

- **Few players: very important.** Many boards have only 1, 2 or 3 players today. They must still look good and not half empty.
- **Tie for first**: two or three players can all be rank 1.
- **Loading**: grey placeholder shapes.
- **Empty**: "No one here yet", then: All games "Clear a level while signed in and you'll show up here."; By game "Clear a level in this game while signed in to take first place." (score games: "Finish a run in this game…"); Streaks "Clear a level while signed in to start a streak."
- **Error**: "Leaderboard unavailable" and a short reason.
- **Signed out** (with the sign-in card) and **signed in** (with the "You" row).

## 6. Sample data (made-up players)

**All games, This week** (64 players on this board)

| Rank | Name | Points | Small line |
|---|---|---|---|
| 1 | Maya R | 8,450 | 412 levels |
| 2 | Leo K | 7,200 | 365 levels |
| 3 | Aisha M | 6,125 | 298 levels |
| 4 | Tom B | 4,900 | 240 levels |
| 4 | Priya S | 4,900 | 205 levels |
| 6 | Noah W | 3,575 | 160 levels |
| 7 | Sofia L | 2,250 | 121 levels |
| 8 | Kenji T | 1,400 | 88 levels |
| 23 | Sam P (You) | 375 | 19 levels |

**All games, All time** (212 players on this board)

| Rank | Name | Points | Small line |
|---|---|---|---|
| 1 | Maya R | 48,600 | 412 levels |
| 2 | Leo K | 41,500 | 365 levels |
| 3 | Aisha M | 34,925 | 298 levels |
| 4 | Tom B | 27,250 | 240 levels |
| 5 | Priya S | 22,700 | 205 levels |
| 6 | Noah W | 18,050 | 160 levels |
| 7 | Sofia L | 13,550 | 121 levels |
| 8 | Kenji T | 9,775 | 88 levels |
| 71 | Sam P (You) | 2,050 | 19 levels |

**By game: Pipe Bloom, All time** (a game with levels; 6 players on this board)

| Rank | Name | Stars | Small line |
|---|---|---|---|
| 1 | Leo K | 96 ★ | 34 levels |
| 2 | Maya R | 81 ★ | 29 levels |
| 3 | Sofia L | 52 ★ | 20 levels |
| 4 | Tom B | 30 ★ | 12 levels |
| 5 | Sam P (You) | 11 ★ | 5 levels |
| 6 | Kenji T | 3 ★ | 1 level |

**By game: 2048, All time** (a score game with only 2 players)

| Rank | Name | Best score |
|---|---|---|
| 1 | Aisha M | 33,820 pts |
| 2 | Noah W | 9,460 pts |

**Streaks, This week** (41 players on this board)

| Rank | Name | Streak | Small line |
|---|---|---|---|
| 1 | Maya R | 12 days | best 14 |
| 2 | Leo K | 9 days | best 14 |
| 3 | Aisha M | 7 days | best 11 |
| 4 | Tom B | 5 days | best 9 |
| 4 | Priya S | 5 days | best 6 |
| 6 | Noah W | 4 days | best 8 |
| 7 | Sofia L | 2 days | best 5 |
| 8 | Kenji T | 1 day | best 3 |

## 7. Look and feel

- **Font**: Figtree.
- **Colours**: blue #1072ED (main, buttons, "You"), yellow #FDD535 (brand, trophy), violet #7C4DFF, pink #E5487F, orange #FF7A1A (streak flame). Podium: gold #FFD43B, silver #CED4DA, bronze #F3B37A.
- **Avatar colours**: #1072ED, #7C4DFF, #E5484D, #12A594, #FF6B1A, #D6409F, #0091FF, #8E4EC6.
- **Light theme**: page #FFFFFF, card #FFFFFF, text #0B0B0F, muted text #6B6B75, lines #EEEEF0, soft fill #F1F2F5.
- **Dark theme**: page #0A0A0B, card #111114, text #F4F4F5, muted text #8B8B93, lines #1F1F24, soft fill #1C1C21.
- **Compact**: small controls and little padding, so more players fit on the screen. No search box on the page; the header has one.
- The content is now one column, 880px wide. You may use more width on desktop.
- Phone: all four period tabs fit without scrolling, tap targets at least 40px, no sideways page scrolling.
- Light motion is welcome; turn it off for people who prefer reduced motion. Text must be easy to read in both themes.

## 8. The games in the picker (87)

**Games with levels, ranked by stars (66):** Beasts vs Aliens, Blind Salvo, Brick Breach, Bumper Cup, Business Tycoon, Buzz Off, Carrom, Chess, Clackdown, Corner Pocket, Crater Duel, Critter Crate, Crowd Surge, Dead on Delivery, Deedhaven, Dig & Drop, Dots and Boxes, Double Take, Fair Slice, Fickle Floor, Full Send Racing, Fuseline, Glaze, Gulpington, Hangman, Helix Drop, Hop & Crown, Jigsaw Puzzle, Kettle Corps, Knife Toss, Knuckle Riot, Last Bite, Loop Line, Loot Lasso, Low Fuel, Ludo, Lumen Board, Marble Mosaic, Moon Market, Mowbot, Neon Link, Ninefold, Oak & Ivory, Parcel, Patchlands, Pen Fight, Picto Sums, Pipe Bloom, Potshot, Rink Rush, Sizzle Sort, Snakes & Ladders, Snapfit, Sprout Splash, Stack Tower, Sticker Slide, Still Bug, Stirred, Tile Tales, Tiltwood, Trail, Tumble Brick, Twofold, Water Sort, Wordgrove, Wordwind.

**Score games, ranked by best score (21):** 2048, Broadside, Coil Clash, Dockfall, Dunefall, Farwheel, Guesswork, Hedgerow Run, Hill Hopper, Last Card, Loopjaw, Lumo Leap, Mind Meter, Orbital Pinball, Rollsplash, Ronin Rush, Skyfin, Snake Fill, Solitaire, Sunpane, Veggie Drop.

## 9. Second, smaller design: the popup inside a game

Each game has a "Leaderboard" button that opens a popup, 440px wide at most, showing only that game's all-time board: game icon, "Pipe Bloom leaderboard", one line on how it is ranked, close button, the top 10 as simple rows, the viewer's own row if they are lower, the number of players, a Google sign-in button if signed out, an "All leaderboards" link and a "Back to game" button. It should match the new page.
