# oolo.live – Organic Traffic Plan

_Written 2026-12-10._

## Where things stand

The on-page SEO is already in good shape:

- Every game page has a title built around a term people actually search (for example "Spot the Difference Game", "Connect the Dots Line Puzzle").
- Each game page has VideoGame, FAQ, how-to and breadcrumb schema, long About/FAQ sections, related-game links and a share (OG) image.
- Sitemap is submitted to Google Search Console and Bing Webmaster Tools; IndexNow is set up (`npm run indexnow`).

Tweaking individual pages won't gain much more. The site is short on:

1. **More pages that match what people search for**
2. **Reasons for visitors to come back and share**
3. **Links from other sites (backlinks)**

---

## 1. More pages people search for (do these first)

- **Category hub pages** built from the existing registry tags:
  `/logic-puzzles`, `/physics-games`, `/brain-games`, `/word-games`, `/math-puzzles`, `/relaxing-games`, `/match-3-games`.
  - Each needs 150–300 words of real intro text, a grid of the games, and its own FAQ + ItemList schema.
  - People search "free logic puzzles online", not "Lumen Board", so these pages can rank for broad terms.
  - Link them from the home page and from each game's breadcrumb.
- **"Free [type] online" landing angles.** Several games fit popular categories:
  - Spot the difference → Double Take
  - Water sort / ball sort → Dig & Drop
  - Connect the dots → Neon Link
  - 2048-style merge → Twofold
  - Brick breaker → Brick Breach

  Hub pages like "Spot the difference games online free – no download" target those searches directly.
- **Seasonal page now.** A "Christmas puzzle games" page plus the Christmas theme (already on the features list) can catch holiday searches. Next year, publish it by mid-November so it's indexed in time.

## 2. Bring visitors back and get them sharing

- **Daily puzzle with a shareable result.** Add `/daily` with one level per day from Trail, Wordwind or Parcel, plus a Wordle-style emoji result card. Daily games grow mostly through people posting results, and "daily puzzle" searches come back every day.
- **Share images showing the score.** When someone shares, the preview should say e.g. "I cleared level 40 of Trail".
- **Login, progress and leaderboards** (already on the features list) help retention, but matter less for search than the two items above.

## 3. Links from other sites (biggest gap)

- **Embeddable games:** an "Embed this game" snippet (iframe + "Play more at oolo.live" link). Teachers and bloggers who embed a game give a link back.
- **Game portals:** list a few games on itch.io, CrazyGames, GameDistribution and Newgrounds, each linking back to the site.
- **Communities:** post in r/WebGames, r/puzzles and r/playmygame; do a "Show HN" on Hacker News; launch on Product Hunt. Post one game at a time, not the whole site.
- **Education:** pitch Picto Sums, Trail and Fair Slice to teacher resource lists and homeschool blogs as free maths/logic games for kids. Those sites tend to link out generously.
- **Short videos:** 15-second clips for YouTube Shorts, TikTok and Reels using the `/video-ad` route. YouTube is also a search engine.

## 4. Later

- **Guide pages** such as "How to solve Lumen Board puzzles" or "Best brain games for adults". Only where there's something real to say – thin AI articles can hurt a small site.
- **Translated versions** (Hindi, Spanish, Portuguese) with hreflang tags, starting with games that have no text. Much less competition in those languages.
- **Speed:** check Core Web Vitals in Search Console once enough data builds up; slow pages rank lower on mobile.

---

## Ongoing

Keep requesting Google indexing (daily quota ~5–6) for the pages not yet indexed: loop-line, still-bug, fair-slice, snip-island, stardrop, cable-fix. Expect most new traffic to come from the hub pages and the daily puzzle.
