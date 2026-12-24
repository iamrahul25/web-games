import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 31;

export const game: GameEntry = {
  slug: "double-take",
  title: "Double Take",
  tagline: "Spot every difference.",
  description:
    "A relaxing spot-the-difference game with 40 levels across 14 storybook scenes, from 3 differences to 10: missing things, new colours and tiny details.",
  tags: ["Puzzle", "Relaxing", "Cute"],
  status: "live",
  accent: "from-orange-200 via-pink-300 to-sky-300",
  levels: 40,
};

export const page: GamePage = {
  heading: "Double Take: spot the difference",
  title: "Double Take: Spot the Difference Game",
  description: "A relaxing spot-the-difference game with 40 levels across 14 storybook scenes: a sunny park, a cosy kitchen, candy land, the beach, a moon base, a farm, a picnic, under the sea, a bedroom, a main street, a night desk, a train station, a toy shop and a night market. Find 3 differences in the first pictures and up to 10 in the last: missing things, new colours and tiny details. Free in your browser.",
  short: "Find the differences between two cute pictures. 40 levels, from 3 differences to 10.",
  summary: "Find the differences between two cute pictures. 40 levels, from 3 differences to 10.",
  genre: [
    "Puzzle",
    "Spot the difference"
  ],
  keywords: [
    "spot the difference",
    "find the differences",
    "find 5 differences",
    "picture puzzle",
    "relaxing game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Compare the two pictures. A few things are different between them.",
    "Tap a difference on either picture to circle it in both.",
    "Differences can be missing or extra things, new colours or small details. From level 9 they can be in either picture.",
    "Stuck? The magnifier circles one difference for a few seconds. You get 3 per level.",
    "Find them all without hints and with 2 misses or fewer for 3 stars."
  ],
  faq: [
    {
      q: "Is Double Take free?",
      a: "Yes. Double Take is free to play in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "How many levels does Double Take have?",
      a: "40 levels across 14 scenes. The first have 3 differences and the last have 10, in busier pictures with smaller changes as you go."
    },
    {
      q: "Is there a time limit?",
      a: "No. A timer shows how long you took, but there is no rush. Stars only depend on misses and hints."
    },
    {
      q: "Does Double Take save my progress?",
      a: "Yes. Your stars, best times and unlocked levels are saved in your browser on this device."
    }
  ],
  share: {
    alt: "Double Take: spot the difference",
    title: "Double Take",
    subtitle: "Spot the differences in 40 cute levels. From 3 to 10.",
    badge: "Free puzzle game"
  }
};

export const seo: GameSeo = {
  kind: "spot-the-difference game",
  intro: [
    "Double Take is a relaxing spot-the-difference game with 40 levels across 14 storybook scenes: a sunny park, a cosy kitchen, candy land, the beach, a moon base, a farm, a picnic, under the sea, a bedroom, a main street, a night desk, a train station, a toy shop and a night market.",
    "Compare the two pictures and tap each change you find. The first levels have three differences and the last have up to ten, including missing things, new colours and tiny details.",
  ],
  features: [
    "40 levels across 14 storybook scenes",
    "From 3 differences up to 10 per picture",
    "Missing objects, new colours and small details, in either picture",
    "A magnifier hint that circles one difference",
    "Tap either picture to mark a difference in both",
  ],
  tips: [
    "Split the picture into quarters and compare one quarter at a time.",
    "Check colours separately from shapes. Colour changes are easy to miss when you look for missing objects.",
    "Check both pictures: from level 9 a change can be in either one, like something extra on the left.",
    "Look at the edges and the background. Differences often hide away from the main subject.",
  ],
  faq: [
    { q: "Is Double Take good for kids?", a: "Yes. The bright, friendly scenes and simple tap controls suit all ages, and the early pictures have only three differences." },
    { q: "What kinds of differences are there?", a: "Missing or extra objects, changed colours and small details, such as a hat, a flag or the time on a clock." },
  ],
};

export const guide: GameGuide = {
  heading: "How to find differences faster",
  paragraphs: [
    "Do not stare at the whole picture. Pick one object, check it in both, and move to its neighbour, going clockwise around the scene. It feels slow and it is quicker than darting about.",
    "Spot-the-difference is an easy game to share. Young children can manage the three-difference scenes, while the ten-difference ones will keep an adult looking. There is no rush, and the magnifier hint helps with the last stubborn one.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "find hidden";
