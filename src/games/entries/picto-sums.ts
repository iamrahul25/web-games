import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 33;

export const game: GameEntry = {
  slug: "picto-sums",
  title: "Picto Sums",
  tagline: "What is each picture worth?",
  description:
    "Picture maths brain teasers: work out what each fruit, sweet or critter is worth, then solve the last line. Count carefully and do × first. 100 levels from Easy to Genius.",
  tags: ["Puzzle", "Math", "Brain"],
  status: "live",
  accent: "from-amber-200 via-rose-400 to-violet-500",
  levels: 100,
};

export const page: GamePage = {
  heading: "Picto Sums: picture maths puzzles",
  title: "Picto Sums: Picture Maths Puzzle",
  description: "A picture maths puzzle in the style of the viral brain teasers. Each fruit, sweet, critter, toy or plant stands for a number. Use the equations to work out what each picture is worth, then solve the last line. Watch for the tricks: a picture of two bananas is worth twice as much as one, and × comes before +. 100 levels from Easy to Genius. Free in your browser.",
  short: "Work out what each picture is worth, then solve the last line. 100 levels from Easy to Genius.",
  summary: "Work out what each picture is worth, then solve the last line. 100 levels from Easy to Genius.",
  genre: [
    "Puzzle",
    "Math"
  ],
  keywords: [
    "picture maths puzzle",
    "emoji math puzzle",
    "fruit math puzzle",
    "IQ test puzzle",
    "brain teaser",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Each kind of picture stands for a number. Start with the line that uses only one kind of picture.",
    "Use what you know to work out the next picture, line by line.",
    "Count carefully: a picture showing two of something is worth twice as much as one.",
    "Do × before + and −, just like real maths.",
    "Type your answer on the number pad and press Check. Solve it in one or two tries without hints for 3 stars."
  ],
  faq: [
    {
      q: "Is Picto Sums free?",
      a: "Yes. Picto Sums is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Picto Sums have?",
      a: "100 levels in five groups: Easy, Medium, Hard, Expert and Genius. Each group adds a new trick."
    },
    {
      q: "Does every puzzle have one answer?",
      a: "Yes. Every puzzle can be solved one picture at a time, so there is exactly one answer. Hint reveals the value of a picture if you get stuck."
    },
    {
      q: "Does Picto Sums save my progress?",
      a: "Yes. Your stars and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Picto Sums: picture maths puzzles",
    title: "Picto Sums",
    subtitle: "What is each picture worth? 100 picture maths puzzles.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "picture maths brain teaser",
  intro: [
    "Picto Sums is a collection of picture maths brain teasers. Fruits, sweets, critters, toys and plants each stand for a number. Use the equations to work out what each picture is worth, then solve the final line.",
    "Like the puzzles that go viral online, they hide small tricks: a picture of two bananas is worth twice as much as one, and × comes before +. With 100 levels from Easy to Genius, it's a quick daily workout for logic and arithmetic.",
  ],
  features: [
    "100 levels from Easy to Genius",
    "Fruits, sweets, critters, toys and plants as number symbols",
    "Hidden tricks like counting groups and order of operations",
    "On-screen number pad for answers",
    "Three stars for solving in one or two tries without hints",
  ],
  tips: [
    "Start with the line that uses only one kind of picture. It gives you a value straight away.",
    "Count carefully. Pictures can show two or three of something, and that changes their value.",
    "Do × and ÷ before + and −, just like real maths.",
    "Check the last line closely. It often uses a slightly different picture from the ones above.",
  ],
  faq: [
    { q: "Is Picto Sums good for kids learning maths?", a: "Yes. The Easy levels use simple addition with pictures, and later levels practise multiplication and order of operations." },
    { q: "What is the trick in picture maths puzzles?", a: "Most tricks are counting the items in each picture carefully and doing multiplication before addition." },
  ],
};

export const guide: GameGuide = {
  heading: "Why picture maths puzzles catch people out",
  paragraphs: [
    "The sums are simple. The mistakes come from looking too quickly: a bunch with three cherries in one line and two in the last, or a multiplication hiding after an addition. Picto Sums is built around exactly those details.",
    "It works well for practice because each level is short. Work out one value per line, write it in your head, and read the final line one picture at a time. From Easy to Genius there are 100 to get through.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "number fruit";
