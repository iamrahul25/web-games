import type { Metadata } from "next";
import DigDropApp from "@/games/dig-drop/DigDropApp";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Dig & Drop: Sand Digging Ball Sort Puzzle",
  description:
    "Dig tunnels through the sand and guide every coloured ball into the matching jar. A free physics puzzle game with 10 levels from very easy to insane. Play instantly in your browser.",
  alternates: { canonical: "/games/dig-drop" },
  openGraph: {
    title: "Dig & Drop: Sand Digging Ball Sort Puzzle",
    description: "Dig the sand, sort the balls. 10 brain-teasing levels, free in your browser.",
    url: "/games/dig-drop",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Dig & Drop: Sand Digging Ball Sort Puzzle",
    description: "Dig the sand, sort the balls. 10 brain-teasing levels, free in your browser.",
  },
  keywords: ["dig and drop", "sand puzzle game", "ball sort puzzle", "physics puzzle", "free browser game"],
};

export default function DigDropPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: "Dig & Drop",
    url: `${SITE.url}/games/dig-drop`,
    description: "A physics puzzle game: dig tunnels in the sand so every coloured ball rolls into the matching jar.",
    genre: ["Puzzle", "Physics"],
    gamePlatform: "Web browser",
    applicationCategory: "Game",
    operatingSystem: "Any",
    image: `${SITE.url}/games/dig-drop/opengraph-image`,
    inLanguage: "en",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD", availability: "https://schema.org/InStock" },
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
  };
  return (
    <main>
      <h1 className="sr-only">Dig &amp; Drop: sand digging ball sort puzzle</h1>
      <DigDropApp />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
