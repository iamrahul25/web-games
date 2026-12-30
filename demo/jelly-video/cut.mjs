// The film: which run of the game is seen when, how fast, from where, and the words on it. Times in seconds.
//   seed, big   the run (the same seed always plays the same in Chrome); from: seconds into that run when the scene starts
//   speed       [t, speed]: 1 is the game's own speed (steps of 1/9). Slow down only after the moment that matters: it changes the run a little.
//   cam         [t, zoom, x, y]: x, y in cells of the jar (9 wide, 18 high) at the middle of the picture; .72 shows the whole jar
//   words       [text, from, to, { y, size }]: *word* is yellow
//   acts        [t, "shake" | "auto"]: press the shake button; let the player go on
/** The first burst comes at 1.6 s + LEAD: room for the first spoken line. All other scenes start this much later than in the 35 s cut. */
export const LEAD = 32 / 60;
export const SCENES = [
  { id: "hook", soft: true, len: 3.6 + LEAD, seed: 303, big: 0, from: 52.65 - LEAD, speed: [[0, 1], [1.7 + LEAD, 1], [2.1 + LEAD, .56], [3.6 + LEAD, .67]], cam: [[0, .78, 4.5, 7], [1.5 + LEAD, .9, 4.5, 6.5], [1.75 + LEAD, .74, 4.5, 8.3], [3.6 + LEAD, .78, 4.5, 8.8]],
    words: [["Half a second\nto *GAME OVER…*", -1, 1.55 + LEAD, { size: 112 }], ["*BOOM!*", 1.62 + LEAD, 9, { size: 210, y: 300 }]] },
  { id: "jelly", len: 3.0, seed: 302, big: 0, from: .7, faces: true, speed: [[0, 1], [.45, 1], [.6, .33], [1.15, .33], [1.4, 1]], cam: [[0, 1.05, 4.5, 12], [.55, 1.45, 3.4, 14], [1.2, 1.5, 3.4, 14.3], [1.8, 1.12, 4.5, 13], [3, 1.16, 4.5, 13.5]], words: [["Not blocks.\n*JELLY!*", .05, 3, { size: 124 }]] },
  { id: "melt", len: 3.0, seed: 302, big: 0, from: 3.65, faces: true, speed: [[0, 1]], cam: [[0, 1.1, 4.5, 13], [3, 1.22, 4.5, 14]], words: [["Same color?\nIt *melts* together", .05, 3]] },
  { id: "wall", len: 4.2, seed: 302, big: 0, from: 8.55, mark: true, speed: [[0, 1]], cam: [[0, .95, 4.5, 11], [2, 1.02, 4.5, 12.5], [4.2, .95, 4.5, 12]], words: [["Stretch it\n*wall to wall…*", .05, 2.42], ["*BURST!*", 2.5, 4.2, { size: 190, y: 280 }]] },
  { id: "combo", len: 3.9, seed: 310, big: 0, from: 36.1, speed: [[0, 1]], cam: [[0, .76, 4.5, 8.5], [3.9, .8, 4.5, 9]], words: [["Burst again?\n*COMBO!*", .05, 3.9]] },
  { id: "shake", len: 3.6, seed: 400, big: 0, from: 42.3, speed: [[0, 1]], acts: [[.8323, "shake"]], cam: [[0, .76, 4.5, 8.5], [3.6, .76, 4.5, 8.5]], words: [["Stuck?", .02, .8, { size: 170, y: 280 }], ["*SHAKE* the jar!", .85, 3.6, { size: 128, y: 280 }]] },
  { id: "full", len: 3.2, seed: 307, big: 0, from: 54.45, speed: [[0, 1]], cam: [[0, .76, 4.5, 8.5], [3.2, .92, 4.5, 6]], words: [["Jar full?", .05, 1.9, { size: 150, y: 280 }], ["*Game over!*", 2, 3.2, { size: 150, y: 280 }]] },
  { id: "dare", len: 5.5, seed: 305, big: 0, from: 50.7, speed: [[0, 1]], cam: [[0, .76, 4.5, 8.5], [5.5, .76, 4.5, 8.5]], words: [["How high can\n*YOU* score?", .05, 2.7], ["Climb the *all-time*\nleaderboard", 2.8, 5.5]] },
  { id: "title", len: 2.1, seed: 300, big: 0, from: 39.2, soft: true, speed: [[0, .56]], cam: [[0, .8, 4.5, 8.5], [2.1, .9, 4.5, 9]], words: [] },
];
/** The last seconds: the oolo.live card (outro.html), from second `from` of its own clock. */
export const CARD = { id: "card", len: 4.5, from: 2.44 };
export const LENGTH = SCENES.reduce((a, s) => a + s.len, 0) + CARD.len;
