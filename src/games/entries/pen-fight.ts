import type { GameEntry, GameGuide, GamePage, GameSeo } from "../types";

/** Its place in the list of games: the highest is the newest and comes first. */
export const added = 77;

export const game: GameEntry = {
  slug: "pen-fight",
  title: "Pen Fight",
  tagline: "Flick yours. Drop theirs.",
  description:
    "The classroom classic from Indian schools, on your screen. Pull back, let go, and knock the other pen off the desk while yours stays on. Climb a school ladder of fifty rungs with a boss on every fifth, pick bots from Easy to Elite or one that adapts to you, survive an endless line of pens, or share the screen with a friend. Thirteen pens to win and restyle, each with its own weight, reach, grip and bounce.",
  tags: ["Physics", "Arcade", "Skill", "2 Player"],
  status: "live",
  accent: "from-amber-400 via-orange-700 to-emerald-900",
  levels: 50,
  best: "endless",
};

export const page: GamePage = {
  heading: "Pen Fight: the classroom desk battle",
  title: "Pen Fight: Free Online Pen Flicking Game",
  description: "Play Pen Fight free in your browser. Flick your pen and knock the other one off the desk, like in the back row at school. 50 ladder rungs, five bot levels, Survival and two players on one screen. Works on phones. No download.",
  short: "Flick your pen and knock the other one off the school desk.",
  summary: "A turn-based pen flicking game with real physics: knock the other pen off the desk, on a 50-rung school ladder or against a friend.",
  genre: [
    "Physics",
    "Skill",
    "Arcade"
  ],
  keywords: [
    "pen fight",
    "pen fighting game",
    "pen flick game",
    "pen fight online",
    "indian school games",
    "physics game",
    "two player game",
    "desk game",
    "flick game",
    "Oolo Games"
  ],
  howTo: [
    "Pull back anywhere on the screen and let go, like a slingshot. The further you pull, the harder the flick.",
    "Tap your pen first to choose where the finger hits it. The middle sends it straight, the ends make it spin.",
    "Knock the other pen off the desk to win the round. A pen falls when its balance point crosses the edge, so yours can fall too.",
    "If both pens fall, the round is played again. The first to win two rounds wins a ladder match.",
    "On a keyboard, aim with the left and right arrows, set the power with up and down, move the hit point with A and D, and flick with Space.",
    "A ladder win gives one star. Losing no round gives another, and so does winning in 7 flicks or fewer."
  ],
  faq: [
    {
      q: "What is a pen fight?",
      a: "A game played on school desks, above all in India. Two players take turns to flick their pens at each other, and the pen that falls off the desk loses."
    },
    {
      q: "Is Pen Fight free?",
      a: "Yes. You can play it in your browser on oolo.live, with no download and no sign-up. Coins are earned by playing and are never sold."
    },
    {
      q: "Can two people play?",
      a: "Yes. Choose 2 players and take turns on the same phone, tablet or computer."
    },
    {
      q: "How do I win the special pens?",
      a: "Beat the bosses on rungs 5, 10, 15, 20 and 25 of the School Ladder. Each one hands over their own pen, from a thick marker to the red pen of the principal."
    },
    {
      q: "What does the cap do?",
      a: "It changes the balance. On the tail, the tip whips around and spins better. On the tip, the pen hits straight and hard. With the cap lost, the pen is lighter and faster, but easier to push off."
    },
    {
      q: "Is my progress saved?",
      a: "Yes. Pens, coins, rungs and stars are kept in your browser, and in your account when you sign in."
    }
  ],
  share: {
    alt: "Pen Fight, a blue-capped pen knocking a red-capped pen off a carved wooden school desk",
    title: "Pen Fight",
    subtitle: "Flick yours. Drop theirs.",
    badge: "Free, 50 rungs and 2 players"
  }
};

export const seo: GameSeo = {
  kind: "pen flicking game",
  intro: [
    "Pen Fight brings the game of the back benches to the browser. Two pens lie on a school desk, and the players take turns to flick them. Whoever knocks the other pen to the floor and stays on the desk wins the round.",
    "It is quick to learn and hard to master, because every pen is a real body with weight, length, grip and bounce. Hit it in the middle and it slides straight. Hit it near an end and it turns into a windmill. A dotted line shows where your flick goes until it touches something, and the rest is up to you.",
  ],
  features: [
    "Real pen physics: where you hit it decides how it slides and spins",
    "A School Ladder of 50 rungs with stars, bosses, and erasers and geometry boxes in the way",
    "Five bot levels, one of them learning how you play",
    "Survival: one life and an endless line of pens",
    "Two players on one screen",
    "Thirteen pens, five of them won from bosses",
    "Four desks, from slow cloth to slippery canteen steel",
    "Colors, patterns, ink trails and your own name on the barrel",
    "Plays upright or sideways, with touch, mouse or keyboard",
  ],
  tips: [
    "Look at your own pen first. A full-power flick that misses often takes your pen over the edge.",
    "Aim at the end of the other pen when it lies along the edge. It turns around its middle and swings off the desk.",
    "With both pens near the center, play a soft flick that pushes theirs toward an edge. The next one finishes it.",
    "Try to stop your pen in the middle of the desk or pointing at the edge. It is hardest to push off from there.",
    "Heavy pens like the Four-Color Jumbo are hard to move. Light ones like the Butter Glide are quick but fly off easily.",
    "After twelve flicks the desk gets polished and everything slides further, so use a little less power.",
  ],
  faq: [
    { q: "Which pen is best to start with?", a: "The Nila 045 you get for free is a good all-round pen. The Rubber Gripper for 320 coins is the first big step: its sleeve holds the desk, so it is hard to push off." },
    { q: "Is there an end to the ladder?", a: "No. The site counts stars for the first 50 rungs, where the bots reach their full strength, and the ladder goes on after that." },
  ],
};

export const guide: GameGuide = {
  heading: "How to win a pen fight",
  paragraphs: [
    "Think of each flick as two questions: where does their pen go, and where does mine stop? Beginners only ask the first one. A hard straight hit moves the other pen well, but if you miss by a finger, your own pen sails off the desk. Use about two thirds of the power until you can hit reliably, and keep full power for when their pen lies near an edge.",
    "The spin is what decides matches. Tap near an end of your pen before you pull, and the flick turns it into a sweeping bar that covers a much wider path. That is the right shot when the other pen lies far away or at an awkward angle. When it lies right in front of you, hit through the middle instead, because a straight push gives it more speed. Win in 7 flicks or fewer without losing a round, and the rung gives you all three stars.",
  ],
};

/** Words players may type into the search box. Never shown, so other games' names go here and nowhere else. */
export const search = "pen fighting pen flick pens pencil india indian school classroom desk bench nostalgia childhood 90s bottle flip carrom marbles kanche slingshot knock off push off sumo physics turn based two player 2 player local multiplayer same screen friend dangal kalam eraser fight rubber fight notebook backbencher";

/** The highest score the server takes: far above any real run, or the exact top where the game has one. */
export const bestMax = 10_000;
