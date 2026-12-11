import type { Metadata } from "next";
import { ACCENTS } from "@/components/game/accents";
import GameAbout from "@/components/game/GameAbout";
import { gameJsonLd } from "@/components/game/gameJsonLd";
import GameTopBar from "@/components/game/GameTopBar";
import StardropApp from "@/games/stardrop/StardropApp";
import { SITE } from "@/lib/site";

const TITLE = "Veggie Drop: Cute Vegetable Merge Game";
const DESCRIPTION =
  "Drop cute veggies into a glass jar. When two of the same kind touch they merge into something bigger: a pea becomes a radish, then garlic, a tomato, a potato, broccoli, a cabbage and finally the crowned Pumpkin. A bright, juicy merge game with 20 kawaii vegetables, real physics, Hammer and Swap power-ups, endless play with a high score table and soft, bubbly sound. Play free in your browser.";
const SHORT = "Drop, merge and grow 20 cute veggies from a tiny pea to a crowned pumpkin. Endless play, beat your high score, free in your browser.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/games/stardrop" },
  openGraph: {
    siteName: SITE.name,
    locale: "en_US",
    title: TITLE,
    description: SHORT,
    url: "/games/stardrop",
    type: "website",
  },
  twitter: { card: "summary_large_image", title: TITLE, description: SHORT },
  keywords: ["veggie drop", "vegetable merge game", "veggie merge game", "merge game", "drop and merge game", "cute merge game", "physics puzzle", "free browser game", "Oolo Games"],
};

const HOW_TO = [
  "Move your finger or mouse over the jar to aim, then release to drop the piece.",
  "When two veggies of the same kind touch, they merge into the next one in the chain: Pea, Radish, Garlic, Brussels sprout, Red onion, Mushroom, Tomato, Turnip, Bell pepper, Beetroot, Potato, Kohlrabi, Round brinjal, Lotus root, Broccoli, Purple cabbage, Cauliflower, Cabbage, Kabocha and the crowned Pumpkin.",
  "There are no levels. Keep dropping and merging to fill the jar to the brim. Every merge adds to your score.",
  "Veggies may touch or cross the dotted line, but if one rests wholly above it for a moment, the jar is full and the game ends.",
  "Stuck? Each run gives you 3 Hammers to smash any piece and 3 Swaps to trade the current piece with the next one.",
  "When the game ends you see your top scores, and you can share a picture of your score with the link to play.",
];

const FAQ = [
  { q: "Is Veggie Drop free?", a: "Yes. Veggie Drop is free to play in your browser on oolo.live, with no download and no sign-up." },
  { q: "Does Veggie Drop have levels?", a: "No. It is endless: play until the jar is full and try to beat your high score." },
  { q: "What do the Hammer and Swap do?", a: "The Hammer smashes one veggie of your choice out of the jar, handy when a small one is stuck under big ones or the pile is close to the line. Swap trades the veggie you are holding with the next one. You get 3 of each per run." },
  { q: "Does Veggie Drop save my progress?", a: "Yes. Your top 5 scores are saved in your browser on this device." },
  { q: "Can I play Veggie Drop on my phone?", a: "Yes. It works on phones, tablets and computers with touch, mouse or keyboard (arrow keys to aim, Space to drop)." },
];

export default function StardropPage() {
  return (
    <main className="min-h-dvh">
      <h1 className="sr-only">Veggie Drop: cute vegetable merge game</h1>
      <div className="puzzle stardrop">
        <div className="gshell" style={ACCENTS.stardrop}>
          <GameTopBar name="Veggie Drop" howTo={HOW_TO} />
          <StardropApp />
        </div>
      </div>
      <GameAbout slug="stardrop" name="Veggie Drop" description={DESCRIPTION} howTo={HOW_TO} faq={FAQ} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: gameJsonLd({ slug: "stardrop", name: "Veggie Drop", description: "A cute drop-and-merge physics game: combine matching vegetables to grow from a tiny pea to a crowned pumpkin.", genre: ["Puzzle", "Casual"], howTo: HOW_TO, faq: FAQ }),
        }}
      />
    </main>
  );
}
