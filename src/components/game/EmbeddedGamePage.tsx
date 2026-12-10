import GameAbout from "./GameAbout";
import { gameJsonLd } from "./gameJsonLd";
import GameTopBar from "./GameTopBar";
import ThemedFrame from "./ThemedFrame";

/** A game built as a standalone HTML/CSS/JS page under public/<dir>/, shown full-screen in a frame. */
export interface EmbeddedGame {
  slug: string;
  name: string;
  /** Path of the standalone page, e.g. "/glaze/index.html". */
  src: string;
  heading: string;
  description: string;
  short: string;
  genre: string[];
  howTo: string[];
  faq: { q: string; a: string }[];
}

export default function EmbeddedGamePage({ game }: { game: EmbeddedGame }) {
  return (
    <main className="min-h-dvh">
      <h1 className="sr-only">{game.heading}</h1>
      <GameTopBar name={game.name} howTo={game.howTo} />
      <ThemedFrame src={game.src} title={`${game.name} game`} className="block h-[calc(100dvh-3.5rem)] w-full border-0 bg-(--s-bg)" />

      <GameAbout slug={game.slug} name={game.name} description={game.description} howTo={game.howTo} faq={game.faq} />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: gameJsonLd({ ...game, description: game.short }) }} />
    </main>
  );
}
