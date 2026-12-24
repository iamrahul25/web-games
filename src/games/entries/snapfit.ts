import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 28;

export const game: GameEntry = {
  slug: "snapfit",
  title: "Snapfit",
  tagline: "Slide the blocks. Snap the pictures.",
  description:
    "A sliding picture puzzle: every picture is cut into pieces and scattered across colourful blocks. Slide the blocks through the gaps, line the pieces up and watch each picture snap together. Plan around arrow, bolted and frozen blocks before the timer runs out. 30 levels.",
  tags: ["Puzzle", "Brain", "Relaxing"],
  status: "live",
  accent: "from-violet-400 via-indigo-500 to-sky-500",
  levels: 30,
};

export const page: GamePage = {
  heading: "Snapfit: slide the blocks, snap the pictures",
  title: "Snapfit: Sliding Picture Block Puzzle",
  description: "A sliding picture puzzle with 30 levels. Every picture is cut into pieces and scattered across colourful blocks. Slide the blocks through the gaps, line the pieces up and watch each picture snap together: cows and pigs, burgers, cupcakes, octopuses, rockets, dragons and more. Plan around arrow blocks, bolted blocks and frozen blocks before the timer runs out. Free in your browser.",
  short: "Slide the blocks, line up the pieces and snap every picture back together. 30 levels.",
  summary: "Slide the blocks, line up the pieces and snap every picture back together. 30 levels.",
  genre: [
    "Puzzle",
    "Brain",
    "Relaxing"
  ],
  keywords: [
    "picture puzzle",
    "sliding block puzzle",
    "slide puzzle",
    "picture slide game",
    "brain teaser",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drag a block to slide it. Blocks slide only through empty space, but they can go around corners.",
    "Each picture at the top is cut into pieces spread over several blocks. Line the pieces up in the right formation and the picture snaps together and clears.",
    "The formation can be anywhere on the board. Only how the pieces sit next to each other matters.",
    "One block can carry pieces of two pictures. When one of them snaps, the block breaks into smaller blocks.",
    "Arrow blocks slide only the way the arrows point, bolted blocks never move, and frozen blocks thaw after the number of pictures on them have snapped.",
    "Rebuild every picture before the timer runs out. Finish in par moves for 3 stars. Undo is free and Hint shows a good next move (3 per level)."
  ],
  faq: [
    {
      q: "Is Snapfit free?",
      a: "Yes. Snapfit is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels are there?",
      a: "30 levels across ten picture themes, from a sunny farm to a magic realm. Every level was cleared by a computer solver, so each one can be finished."
    },
    {
      q: "Does Snapfit save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Snapfit: slide the blocks, snap the pictures",
    title: "Snapfit",
    subtitle: "Slide the blocks. Line up the pieces. Snap every picture together. 30 levels.",
    badge: "Free picture puzzle"
  }
};

export const seo: GameSeo = {
  kind: "sliding picture block puzzle",
  intro: [
    "Snapfit is a sliding picture puzzle. Each level shows a few pictures at the top, a cow, a burger, a rocket or a baby dragon, and every one of them has been cut into pieces and scattered across chunky coloured blocks on the board. Drag a block and it slides through the empty space, around corners if there is room.",
    "Line the pieces of a picture up in the right formation and it snaps together, flies up to its slot and leaves the board. The pieces can meet anywhere: only how they sit next to each other matters. The real puzzle is space and order, because blocks get in each other's way and one block can carry pieces of two different pictures.",
  ],
  features: [
    "30 levels across ten themes: Sunny Farm, Fruit Stand, Snack Shack, Candy Lane, Ocean Deep, Campsite, Wild Jungle, Deep Space, Music Hall and Magic Realm",
    "Forty hand-picked 3D cartoon pictures, in four-piece and nine-piece sizes",
    "Three twists: arrow blocks that slide one way only, bolted blocks that never move and frozen blocks that thaw as pictures snap",
    "Smooth drag-and-slide blocks, a snap burst, a picture that flies to its slot, chimes and confetti",
    "A par on every level, set by a computer solver, and a timer with a one-time extra 30 seconds",
    "Free undo, and hints that show which block to move and where",
  ],
  tips: [
    "Count the pieces of each picture before you move. A picture split over two blocks needs just one good slide.",
    "Snap the picture that frees the most space first. Cleared cells open the board for everything else.",
    "When a block carries two pictures, decide which one it should join, because snapping one breaks the block apart.",
    "Arrow blocks only slide along their arrows, so build pictures where they already line up.",
    "Frozen blocks show how many more pictures must snap before they thaw. Leave them for later.",
  ],
  faq: [
    { q: "Do the pictures have to go in a set place?", a: "No. A picture snaps as soon as all its pieces sit in the right formation next to each other, anywhere on the board." },
    { q: "Is every Snapfit level possible?", a: "Yes. A computer search cleared every level, and its par is the shortest clearing the search found." },
  ],
};

export const guide: GameGuide = {
  heading: "Making room in Snapfit",
  paragraphs: [
    "Every picture you finish leaves the board and frees space, so the order you build them in decides how hard the level gets. Look first for the picture that needs the fewest slides, then use the room it leaves.",
    "Blocks that carry pieces of two pictures are the ones to watch. They link two goals together, and moving them for one can spoil the other. Undo is free, so test a slide and take it back if it boxes you in.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "jigsaw";
