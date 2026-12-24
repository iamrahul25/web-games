import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 67;

export const game: GameEntry = {
  slug: "bumper-cup",
  title: "Bumper Cup",
  tagline: "Dodgem cars. One ball. No brakes.",
  description:
    "Football with dodgem cars at a night funfair. Drive up the walls and over the ceiling, boost, jump and flip into the ball. Good play fills a hype ring, and a full ring turns your next flip into a burning Screamer. Beat twelve rivals to win the cup, or play quick matches, 2 v 2 and two players on one keyboard, in four arenas with their own ground and gravity.",
  tags: ["Sports", "Arcade", "Action", "Physics", "Multiplayer"],
  status: "live",
  accent: "from-red-400 via-amber-300 to-sky-500",
  levels: 12,
};

export const page: GamePage = {
  heading: "Bumper Cup: football with dodgem cars",
  title: "Bumper Cup: Free Car Football Game, 1 or 2 Players",
  description: "Play Bumper Cup free in your browser: car football with dodgems. Boost, drive up the walls, flip into the ball and beat twelve rivals to the cup. Quick matches, 2 v 2 and two players on one keyboard. Works on phones. No download, no sign-up.",
  short: "Football with dodgem cars: boost, flip and drive up the walls.",
  summary: "Boost, flip and drive up the walls to score with a dodgem car, in four funfair arenas and a twelve-match cup.",
  genre: [
    "Sports",
    "Arcade",
    "Action"
  ],
  keywords: [
    "bumper cup",
    "car football game",
    "car soccer game",
    "rocket car football",
    "2 player car football",
    "2d car soccer",
    "dodgem car game",
    "bumper car game",
    "free browser game",
    "Oolo Games"
  ],
  howTo: [
    "Drive with the left and right arrow keys, or A and D. Keep holding one way to drive up the wall and across the ceiling. On a phone, steer with your left thumb.",
    "Press Space to jump. Press it again in the air while steering to flip, which hits the ball about twice as hard as driving into it.",
    "Hold Shift to boost. In the air, all four arrows point the car's nose, so boosting lets you fly. Yellow pads refill your boost.",
    "Touches, shots and saves fill the pink hype ring. When it is full, your next flip into the ball is a Screamer.",
    "Score more than your rival in two minutes, or be first to five goals. A draw goes to a golden goal.",
    "Win a cup match by one goal for one star, by two for two stars and by four for three."
  ],
  faq: [
    {
      q: "Is Bumper Cup free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up."
    },
    {
      q: "Can two people play?",
      a: "Yes, on one keyboard. The left player uses A and D to drive, Space to jump and Left Shift to boost. The right player uses the arrow keys, Enter and Right Shift. Two gamepads work too."
    },
    {
      q: "Can I play it on a phone?",
      a: "Yes. Steer with your left thumb and use the Jump and Boost buttons on the right. Turn the phone sideways to see more of the pitch. The two-player mode needs a keyboard or gamepads."
    },
    {
      q: "Do some cars drive better than others?",
      a: "No. Cars, paints, boost trails and goal explosions only change how you look and what happens when you score. Every car has the same speed, jump and boost."
    },
    {
      q: "How hard are the rivals?",
      a: "The twelve cup rivals start gentle and get better one by one. In a quick match you choose Easy, Medium, Hard, Elite or Adaptive, which follows your results."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Stars, your level and everything you unlock are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Bumper Cup, a car football game with dodgem cars at a night funfair",
    title: "Bumper Cup",
    subtitle: "Dodgem cars. One ball. No brakes.",
    badge: "Free car football game"
  }
};

export const seo: GameSeo = {
  kind: "car football game",
  intro: [
    "Bumper Cup is football for dodgem cars, seen from the side. The pitch is a closed room with a goal at each end, and the whole room is road: hold one direction and your car climbs the wall, crosses the ceiling and comes down the other side. Jump, flip and boost to get to the ball first and hit it hard.",
    "Every match is at a travelling funfair. Pier Nine is flat and fair, Copper Canyon is a bowl that rolls the ball back to the middle, Frost Fair has a hill and hardly any grip, and Moon Park has half the gravity. Good play fills a hype ring around your boost meter. Once it is full, your next flip into the ball is a Screamer: a burning shot far faster than any other.",
  ],
  features: [
    "A cup of twelve rivals, each a little better than the last, with three stars to earn in every match",
    "Quick matches against Easy, Medium, Hard, Elite or Adaptive rivals, 1 v 1 or 2 v 2",
    "Two players on one keyboard or with two gamepads",
    "Four arenas with their own ground, grip and gravity",
    "Walls and ceilings you can drive on, double jumps, flips and flying with boost",
    "Cars at top speed wreck the rival they hit, who comes back a moment later",
    "A slow-motion replay after every goal, which you can skip",
    "Six cars, ten paints, seven boost trails and six goal explosions to unlock by playing",
    "Keyboard, gamepad and touch controls, with settings for graphics and for gentler flashes",
  ],
  tips: [
    "Flip into the ball instead of driving into it. The shot is about twice as fast.",
    "Stay between the ball and your own goal. Chasing it from the wrong side ends in own goals.",
    "Tap boost. Long holds empty the tank, and an empty tank means you are late to the next ball.",
    "Drive over the yellow pads on your way back to goal. The big orange ones higher up fill most of the tank.",
    "When the ball is high, take the wall: drive up it and jump off towards the ball.",
    "Save a full hype ring for a clear sight of goal. A Screamer is very hard to stop.",
  ],
  faq: [
    { q: "How long is a match?", a: "Two minutes, or until somebody has five goals. In a quick match you can play to three, five or seven. If the scores are level at the end, the next goal wins." },
    { q: "What is a Screamer?", a: "A super shot. Touches, shots and saves fill the pink ring around the boost meter, and with a full ring your next flip into the ball sends it off burning." },
  ],
};

export const guide: GameGuide = {
  heading: "How to score more goals in Bumper Cup",
  paragraphs: [
    "Most goals come from the second touch, not the first. At the kick-off a spring throws the ball up, and both cars race for it. If you are sure to be second, don't go: hang back a car length or two and meet the ball where it comes down. When you do go, aim to hit the side of the ball that faces away from their goal, and flip as you arrive. A jump, then a second press while steering at the ball, turns a soft bump into a shot.",
    "Use the arena. In Copper Canyon the ball always rolls home to the middle, so wait on the slope above it. On Frost Fair you slide for a long way, so turn early and let the hill do the braking. In Moon Park the ball stays up for ages: get on the wall, jump off and fly. Everywhere, come back through the boost pads on your own side, because a defender with a full tank can reach nearly anything.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "football soccer car cars rocket league dodgem bumper cars vehicle driving goal ball turbo boost sport match two player 2 player 2v2 tournament cup neon funfair fairground carnival";
