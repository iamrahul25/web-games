# SEO to-do list

What to do so that more people find oolo.live through search. Written 30 December 2026 after checking Search Console,
Analytics and the code. Work from the top: the order is by how much each item should help.

> The GitHub repo is public, so this file has no traffic numbers. They are in Search Console and Analytics.

**This is the working list.** [organic-traffic-plan.md](organic-traffic-plan.md) has the older ideas behind some items.
Where the two differ, follow this one.

## Why this list exists

Google showed the site more every day until 23 December. From 24 December it almost stopped, although the pages are still
in its index.

- **Ruled out:** a manual penalty, a security issue, removed pages, blocked crawling, and "noindex" on the guide pages.
- **Most likely, but not proven:** Google does not trust the site enough yet. It is new, no other site links to it, and it
  got about 97 similar guide pages in three weeks.

So the biggest gains come from **links from other sites** and **better pages**, not from more pages or more indexing requests.

## How to mark progress

Change the box and add the date and commit, for example `- [x] **1.** Home page links (2 Jan, abc1234)`. An item is done
when its "Done when" line is true.

`[ ]` open · `[~]` started · `[x]` done · `[-]` decided not to do · `[>]` postponed

## Checklist

**First: the two builds**
- [~] **1.** [Link the home page to the game guides](#1-link-the-home-page-to-the-game-guides) (code; built 30 Dec, not live yet)
- [~] **2.** [Add category pages](#2-add-category-pages) (code; built 30 Dec, not live yet)

**Most important: trust**
- [ ] **3.** [Get links from other sites](#3-get-links-from-other-sites) (you)
- [ ] **4.** [Make the brand clear](#4-make-the-brand-clear) (you and code)

**Better pages**
- [ ] **5.** [Improve ten games first](#5-improve-ten-games-first) (code and text)
- [ ] **6.** [Make the guides less alike](#6-make-the-guides-less-alike) (text)
- [ ] **7.** [Slow down on new games](#7-slow-down-on-new-games) (you)

**Small fixes**
- [ ] **8.** [Correct the number of players](#8-correct-the-number-of-players) (code)
- [x] **9.** [Real dates in the sitemap](#9-real-dates-in-the-sitemap) (code; 2 Jan)
- [ ] **10.** [Rename "People also search for"](#10-rename-people-also-search-for) (code)
- [ ] **11.** [Tell Bing about the new addresses](#11-tell-bing-about-the-new-addresses) (one command)

**Measuring**
- [ ] **12.** [Weekly check](#12-weekly-check) (you or a scheduled task)
- [ ] **13.** [Clean up Analytics](#13-clean-up-analytics) (you and code)
- [ ] **14.** [Measure the speed](#14-measure-the-speed) (code)

**Later**
- [>] **15.** [Daily puzzle with a result to share](#15-daily-puzzle-with-a-result-to-share)
- [>] **16.** [Games that other sites can embed](#16-games-that-other-sites-can-embed)
- [>] **17.** [Hindi pages](#17-hindi-pages)

---

## First: the two builds

### 1. Link the home page to the game guides

**Problem:** the home page is the strongest page of the site, but it links only to the `/play` pages, which are hidden from
Google. It links to none of the guides, the pages that should rank.

**Do:** in `src/components/home/GameRow.tsx`, the picture still opens the game, and the name below it opens the guide.

**Watch out for:** a tap on a card must still feel like "play". The name needs a large enough tap area on phones.

**Done when:** the live home page has a normal link to the guide of every game it shows, and a picture still starts the game
in one tap.

### 2. Add category pages

**Problem:** people search for "two player games" or "board games online", and the site has no page for that. The categories
exist only as rows on the home page.

**Do:** start with six pages, each for a search that people really make:

| Page | Aimed at |
|---|---|
| `/category/board-games` | board games online, play with friends or the computer |
| `/category/two-player-games` | 2 player games, games for two on one device |
| `/category/puzzle-games` | free puzzle games online |
| `/category/word-and-number-games` | word games, number games |
| `/category/brain-games` | brain games, logic puzzles |
| `/category/racing-and-sports-games` | racing games, sports games in the browser |

- Each page has its own introduction that helps someone choose a game, the games with a line on what makes each different,
  and a few real questions. No text that is copied from page to page.
- Link them from the home page's row titles, `/games`, the footer and each guide's breadcrumb.
- The text and the games of each page are in `src/games/category-pages.ts`. `npm run check:categories` fails when a title is
  too long, a game is not live, or a sentence is on two pages.
- Add them to the sitemap, `llms.txt` and `src/app/developer/site-map.ts` (`npm run check:sitemap` asks for that one).

**Watch out for:**
- Not under `/games/...`: those addresses already lead to the old game pages (`next.config.ts`).
- The pages do not follow the home page's rows. Those can change any day on `/developer#order` (the saved ones already have
  other names than `categories.json`), while a page that Google knows should keep its subject.
- Add more categories only when these six get visitors. Thin pages would make the main problem worse.

**Done when:** the six pages are live, in the sitemap and linked from the home page, and each has text of its own.

---

## Most important: trust

### 3. Get links from other sites

**Problem:** Search Console shows no links from other sites. This is the biggest gap, and code cannot fix it.

**Do:** one game at a time, one or two places a week. Lead with the strongest: Business Tycoon, Trickle, Patchlands or
Handset.

- [ ] Links to oolo.live in the Instagram, Facebook and YouTube profiles, and in every video description
- [ ] itch.io: a page for one game, with a link to the site
- [ ] Reddit: r/WebGames and r/playmygame, after reading each group's rules on self-promotion
- [ ] Product Hunt launch, for the whole site
- [ ] Hacker News "Show HN", for one game with an interesting technical story (Handset: the phone is the controller)
- [ ] Lists of free browser games: ask to be added
- [ ] Teachers' resource sites: Picto Sums, Trail and Fair Slice, as free maths and logic games

**Watch out for:**
- Never buy links or use link exchanges. Google can punish that.
- Many of these links do not count directly for ranking. They still bring players, and players lead to links that do.
- CrazyGames and Poki do not allow links out of a game, and Poki may ask for exclusivity. They can bring income, not links.

**Done when:** at least ten different sites link to oolo.live in Search Console → Links.

### 4. Make the brand clear

**Problem:** Google changes "oolo games" to "poki games", and OOLO is also the name of a game on Steam.

**Do:**
- [ ] Use exactly the same name, "Oolo Games", with the same logo and link on every profile
- [ ] Add those profiles to the site's structured data (`sameAs` in `src/app/page.tsx`), so Google connects them
- [ ] Add an "About" page: who makes the games, why, and how to get in touch
- [ ] Do not aim for the single word "oolo". Aim for "oolo games" and "oolo.live"

**Done when:** a search for "oolo games" shows oolo.live on the first page.

---

## Better pages

### 5. Improve ten games first

**Problem:** the work is spread over all games equally, but only a few match what people search for.

**Do:** start with the games whose searches already showed the site in Google, or that people know by name:

- [ ] Business Tycoon ("business game online", "indian business game online"), the best page so far
- [ ] Carrom ("carrom online")
- [ ] Ludo ("ludo online with friends")
- [ ] Chess ("chess game vs bot")
- [ ] Snakes and Ladders ("snakes and ladders online free")
- [ ] Jigsaw Puzzle ("online jigsaw puzzle")
- [ ] Dots and Boxes ("dots and boxes online")
- [ ] Last Card ("last card", "last card rules")
- [ ] Dig & Drop
- [ ] Neon Link

For each: real screenshots of the game, the full rules, what is different here (rooms, bot levels, no sign-up), and answers to
questions people really ask. Look at the first five results in Google and offer something they do not.

**Done when:** each of the ten has screenshots and a guide that would be useful to someone who never presses Play.

### 6. Make the guides less alike

**Problem:** every guide has the same sections in the same order, and 83 of them ask "Is this game free?". To Google that can
look mass-produced.

**Do:**
- [ ] Take "free", "saves my progress" and "works on a phone" out of the FAQs. The page already says it is free.
- [ ] Keep only questions about that game
- [ ] Leave a section out when there is nothing special to say
- [ ] Make games of the same kind clearly different: Dockfall and Dunefall, Jigsaw Puzzle and Last Piece, Coil Clash,
      Loopjaw and Snake Fill

**Done when:** no question appears on more than ten guides.

### 7. Slow down on new games

**Problem:** 97 games in three weeks is unusual for a new site, and each brings a page that nobody links to.

**Do:** until the end of January, at most one new game a week. Use the time for items 3, 5 and 6.

**Done when:** four weeks have passed with at most four new games.

---

## Small fixes

### 8. Correct the number of players

**Problem:** the hidden data for Google says every game is for one player, also for Ludo, Carrom, Chess and the online games.

**Do:** in `src/components/game/gameJsonLd.ts`, take the number of players from the game's entry instead of always "1".

**Done when:** games for two or more say so in their structured data, and a check fails when a new game leaves it out.

### 9. Real dates in the sitemap

**Problem:** the sitemap gives 14 December as the last change of every game, also of games added later. Google ignores dates
that are not reliable.

**Do:** each page has its own date in `src/app/page-dates.json`, with a fingerprint of its content. `npm run gen:page-dates` gives a page
that changed today's date, and the build fails when that was forgotten.

**Done when:** a new or changed game shows its own date in the sitemap.

### 10. Rename "People also search for"

**Problem:** this heading on every guide sounds like search data, but the list is simply other similar games.

**Do:** in `src/components/game/GameGuide.tsx`, call it "More games to try".

**Done when:** the new heading is live.

### 11. Tell Bing about the new addresses

**Problem:** the games moved to new addresses on 14 December. There is no record that Bing was told.

**Do:** run `npm run indexnow` after items 1 and 2 are live. It sends every page in the sitemap to Bing and similar
search engines. Google does not use it.

**Done when:** the command answers with 200 or 202.

---

## Measuring

### 12. Weekly check

Every Monday, compare with the week before:

- [ ] Search Console → Performance: impressions, clicks, average position
- [ ] Search Console → Links: how many sites link to oolo.live
- [ ] Search Console → Manual actions, and new messages
- [ ] Which searches and pages are new

Give a change four weeks before judging it. A new site often needs three to six months for steady search traffic.

### 13. Clean up Analytics

- [ ] Leave out your own visits, so the numbers show real players
- [ ] Mark "started a game" as a key event. No key events were recorded, so nobody can see which visits lead to a game
- [ ] Add a campaign tag to links in videos and posts, so their visits do not count as "Direct"

**Done when:** Analytics shows how many visitors from search start a game.

### 14. Measure the speed

**Problem:** Search Console does not have enough visitors yet to rate the speed, so nobody knows how fast the site is on a phone.

**Do:** test the home page, `/games` and one guide with PageSpeed Insights on mobile. Fix what is red.

**Done when:** the three pages have no red values on mobile.

---

## Later

### 15. Daily puzzle with a result to share

One puzzle a day from Trail, Wordwind or Parcel, with a result to post, as Wordle has. It brings players back, and shared
results bring new ones.

### 16. Games that other sites can embed

A small code with which a blog or school can show a game, with a link back to oolo.live. The site does not allow this now:
the security headers in `next.config.ts` stop other sites from framing it. It needs a separate address with its own rules.

### 17. Hindi pages

Most clicks from Google came from India. Start with Business Tycoon, Ludo and Carrom, translated properly and connected with
`hreflang`. Only after the English pages are doing well.

---

## Not worth the time now

- **More indexing requests in Google:** the pages are already indexed.
- **More keywords in the pages' `keywords` tag:** Google ignores it.
- **More structured data for "how to" and FAQ:** Google no longer shows it for sites like this one.
- **Moving to another domain or changing addresses again:** it would lose the little trust there is.
