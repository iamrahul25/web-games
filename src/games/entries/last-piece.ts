import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 96;

export const game: GameEntry = {
  slug: "last-piece",
  title: "Last Piece",
  tagline: "Jigsaws with good company.",
  description: "Jigsaw puzzles on a table that feels real, with people who sit down beside you. Work on one picture together, race them on tables of your own, or take your time alone. 20 painted pictures, each in 24, 60 or about 140 pieces, and somebody may have the last one in their pocket.",
  tags: [
    "Puzzle",
    "Picture",
    "Relaxing"
  ],
  status: "live",
  accent: "from-slate-900 via-indigo-800 to-orange-500",
  levels: 20,
  sideways: true
};

export const page: GamePage = {
  heading: "Last Piece: jigsaw puzzles with company",
  title: "Last Piece: Free Jigsaw Puzzles With Company",
  description: "Play Last Piece free in your browser: jigsaw puzzles alone, at a shared table or as a race against one to four friendly rivals. 20 painted pictures, three difficulties, real knobs and sockets. For phones, tablets and computers. No download.",
  short: "Share a jigsaw, race one, or sit with it alone.",
  summary: "A jigsaw game in which up to four characters, each with habits of their own, share your table or race you.",
  genre: [
    "Jigsaw",
    "Puzzle"
  ],
  keywords: [
    "last piece jigsaw",
    "jigsaw puzzle online",
    "jigsaw against computer",
    "jigsaw race",
    "free jigsaw puzzles",
    "co-op jigsaw",
    "relaxing puzzle game",
    "Oolo Games"
  ],
  howTo: [
    "Choose a picture, a difficulty and who is playing. Easy has 24 pieces, Medium about 60 and Hard about 140.",
    "Drag pieces together with a finger or the mouse. They click and stay joined when they fit, anywhere on the table.",
    "On Medium only edge pieces hold to the mat by themselves, on Hard only the corners. The rest has to join what already lies there.",
    "On Hard the pieces are turned. Tap one to turn it, or press R while you hold it.",
    "The tools show the box, the edge pieces alone, a tidy table, or a pair that fits.",
    "At a shared table, whoever fits the most pieces comes first. In a race, the first finished picture wins."
  ],
  faq: [
    {
      q: "Who are the other players?",
      a: "Six characters played by the computer. Nana Bea does the edge first, Otis sorts by color, Rosa passes you pieces, and Mika keeps one back to put in the last one."
    },
    {
      q: "How good are they?",
      a: "You choose: Learner, Handy, Sharp, Genius, or one that keeps up with you. They look for pieces that fit and sometimes try a wrong one, as people do."
    },
    {
      q: "Can I stop halfway?",
      a: "Yes. Leave the table and the puzzle waits for you, piece by piece, in the same browser. Only a race can't be left and picked up again."
    },
    {
      q: "How do I earn stars?",
      a: "Each picture has three, one for each difficulty. Finishing Hard gives all three at once."
    },
    {
      q: "Is my progress saved?",
      a: "Yes, in your browser, and finished pictures and best times go to your account when you sign in. All 20 pictures are open from the start."
    }
  ],
  share: {
    alt: "Last Piece, a jigsaw puzzle on a wooden table with other players",
    title: "Last Piece",
    subtitle: "Jigsaws with good company.",
    badge: "Free, no download"
  }
};

export const seo: GameSeo = {
  kind: "jigsaw puzzle game with computer players",
  intro: [
    "Last Piece puts a jigsaw on a wooden table and, if you like, people around it. Their hands reach in, pick up a piece, turn it over the gap and put it back when it doesn't fit. They chat a little, cheer when you are on a run, and take a piece you had your eye on. You can take it right back out of their hand.",
    "You can also have the table to yourself. Every puzzle is cut afresh, with knobs and sockets that only fit where they belong, and pieces join anywhere, so you can build the train in one corner and the sky in another before you bring them together. There is no clock to beat unless you want one."
  ],
  features: [
    "20 painted pictures, from floating islands to a cat library",
    "Three difficulties: 24, about 60 and about 140 pieces",
    "Play alone, at one shared table, or in a race",
    "Six characters with their own habits, and five levels of skill",
    "A new cut every time you start a puzzle",
    "Four table tops: walnut, oak, green felt and slate",
    "Unfinished puzzles wait until you come back"
  ],
  tips: [
    "Press the edge button first. With only the border pieces on show, the frame takes a minute or two.",
    "Build off the mat. Pieces join anywhere, and a finished lump is easier to place than five loose ones.",
    "On Hard, turn a piece until its light and lines agree with its neighbors before you try it.",
    "Work where the others are not. Two people on one patch keep taking each other's pieces.",
    "At a shared table, Rosa is the one to ask for help. She brings a piece that fits your last one.",
    "When the count stops one short of the end, somebody is holding out on you. Ask who has it."
  ],
  faq: [
    {
      q: "What does the hint do?",
      a: "It lights up two pieces that belong together. Easy has as many hints as you like, Medium five and Hard three."
    },
    {
      q: "Does a shared table count for my best time?",
      a: "No. Best times come from puzzles you finished alone or in a race. The picture still counts as finished and earns its stars."
    },
    {
      q: "Can I zoom in on a phone?",
      a: "Yes, pinch with two fingers. When you carry a piece to the rim of the screen, the table slides along."
    }
  ]
};

export const guide: GameGuide = {
  heading: "Start with the edge?",
  paragraphs: [
    "Most people sort out the border, and on Medium and Hard the rules agree with them: the mat holds edge pieces, or only corners, and everything else needs a neighbor that already lies there. But the edge is also the plainest part of many pictures. In Sky Isles the top is nothing but blue. There it pays to begin with something you could name, such as a roof or a windmill, and let the edge come to you.",
    "Company changes the plan. Nana Bea will do the border whatever you decide, so leave it to her and take the middle. Dr. Finch builds a chunk off to one side and drops it in whole, which looks like nothing for minutes and then like a lot. If you would rather win than chat, choose Otis: he stays with one color and leaves the rest of the picture to you."
  ]
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "jigsaw, puzzle table, wooden puzzle, picture puzzle, jigsaw planet, jigsaw explorer, co-op, race";
