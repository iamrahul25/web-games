import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 25;

export const game: GameEntry = {
  slug: "jigsaw",
  title: "Jigsaw Puzzle",
  tagline: "Pick a photo. Pick your pieces.",
  description:
    "Jigsaw puzzles made from beautiful photos of animals, places and flowers. Choose one of 20 pictures and how hard it should be, from 12 big pieces to 300 small ones. Pieces click together on the table or in the picture, and an unfinished puzzle waits until you come back.",
  tags: ["Puzzle", "Picture", "Relaxing"],
  status: "live",
  accent: "from-teal-300 via-emerald-500 to-cyan-700",
  levels: 20,
};

export const page: GamePage = {
  heading: "Jigsaw Puzzle: free online jigsaws from 12 to 300 pieces",
  title: "Jigsaw Puzzle: Free Online Jigsaws, 12 to 300 Pieces",
  description: "Play jigsaw puzzles free in your browser. Choose from 20 photos of animals, places and flowers, and set the difficulty with the number of pieces: 12, 24, 48, 108, 192 or 300. Pieces click into place, join each other on the table and wait for you when you leave. No download, no sign-up.",
  short: "Pick one of 20 photos, choose from 12 to 300 pieces and put the picture together.",
  summary: "Pick one of 20 photos, choose from 12 to 300 pieces and put the picture together.",
  genre: [
    "Puzzle",
    "Jigsaw",
    "Relaxing"
  ],
  keywords: [
    "jigsaw puzzle",
    "online jigsaw puzzle",
    "free jigsaw puzzles",
    "picture puzzle",
    "photo jigsaw",
    "300 piece jigsaw",
    "jigsaw for kids",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Tap Puzzles to choose a picture and the number of pieces. More pieces make it harder and earn more stars.",
    "Drag a piece from the tray into the picture. It clicks and stays when it is in the right place.",
    "Pieces that belong together also join outside the picture. Drag one and the rest come along.",
    "Edges shows only the border pieces, Picture shows the whole photo, and Guide shows or hides a faded picture under the board. It starts hidden; turn it on for an easier puzzle.",
    "Hint lights up a piece and the place where it belongs. Hints are free.",
    "Zoom with two fingers or the mouse wheel, and drag an empty spot to move around.",
    "On a keyboard, choose a piece with the left and right arrow keys, pick it up with Enter, move it with the arrow keys and press Enter to place it."
  ],
  faq: [
    {
      q: "Is Jigsaw Puzzle free?",
      a: "Yes. Every picture and every size is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many pieces do the puzzles have?",
      a: "You choose: 12, 24, 48, 108, 192 or 300 pieces. All 20 pictures can be played at every size."
    },
    {
      q: "Can I leave a puzzle and finish it later?",
      a: "Yes. Your pieces and your time are saved in your browser, for up to 12 unfinished puzzles."
    },
    {
      q: "Can I play on a phone?",
      a: "Yes. Drag the pieces with your finger and pinch to zoom in. 12 to 108 pieces are the most comfortable on a small screen."
    }
  ],
  share: {
    alt: "Jigsaw Puzzle: free online jigsaws from 12 to 300 pieces",
    title: "Jigsaw Puzzle",
    subtitle: "20 beautiful photos. 12 to 300 pieces. Find where each one fits.",
    badge: "Free jigsaw puzzle"
  }
};

export const seo: GameSeo = {
  kind: "picture jigsaw puzzle",
  intro: [
    "Jigsaw Puzzle turns 20 photos into classic jigsaws with interlocking pieces. There is a butterfly on a marigold, a toucan, a capybara, a fairytale castle, a harbour in Greece, an old library and more. Pick a picture, decide how many pieces you want, and drag them from the tray into place.",
    "The number of pieces sets the difficulty. Twelve large pieces take a minute or two and suit young children. With 300 small ones the same picture becomes a long, quiet project. Every picture can be played at all six sizes, and each new puzzle is cut and shuffled differently.",
  ],
  features: [
    "20 photos of animals, places, flowers and food, all open from the start",
    "Six levels of difficulty: 12, 24, 48, 108, 192 and 300 pieces",
    "Pieces that click into the picture, or join each other anywhere on the table and then move as one",
    "A faint guide picture under the board that you can switch off for more of a challenge",
    "An Edges button that shows only the border pieces, and hints that light up a piece and its place",
    "Zoom with two fingers, the mouse wheel or the buttons for the puzzles with small pieces",
    "Unfinished puzzles and best times saved in your browser",
    "Touch, mouse and keyboard controls",
  ],
  tips: [
    "Use Edges first and build the frame before anything else.",
    "Look at the picture for strong colours and lines, and start with the pieces that show them.",
    "Join loose pieces next to the picture when you don't know yet where they belong.",
    "Switch off Guide when a puzzle feels too easy.",
    "Zoom in for 192 and 300 pieces, above all on a phone.",
  ],
  faq: [
    { q: "How do the stars work in Jigsaw Puzzle?", a: "Each picture can earn three stars. Finishing it with 12 or 24 pieces earns one star, with 48 pieces two, and with 108 or more all three. Using hints or the guide doesn't cost stars." },
    { q: "Do pieces have to be turned?", a: "No. Every piece is already the right way up, so you only have to find its place." },
    { q: "Where do the photos come from?", a: "From Wikimedia Commons. All of them were released by their photographers for anyone to use (CC0). The photographer is named when you finish a puzzle." },
  ],
};

export const guide: GameGuide = {
  heading: "How to finish a big jigsaw faster",
  paragraphs: [
    "Start with the frame. Switch on Edges and the tray shows only the pieces with a straight side. Place the four corners, then work along each side. With the frame done, every other piece has something to line up with.",
    "Next, work by colour instead of by position. Pull out the pieces of one clear thing, such as a red roof or a beak, and join them on the free part of the table. Joined pieces move together, so you can drag the finished part into place in one go. Keep plain areas such as sky, water and grass for last, when only a few shapes are left to try.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "picture photo image piece";
