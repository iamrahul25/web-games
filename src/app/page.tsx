import { Plus_Jakarta_Sans } from "next/font/google";
import HomeView from "@/components/home/HomeView";
import { gamePath } from "@/games/links";
import { GAMES } from "@/games/registry";
import { FAQ, SITE } from "@/lib/site";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export default function Home() {
  const liveGames = GAMES.filter((g) => g.status === "live");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE.url}/#website`,
        name: SITE.name,
        alternateName: SITE.alternateNames,
        url: SITE.url,
        description: SITE.description,
        inLanguage: "en",
        publisher: { "@id": `${SITE.url}/#org` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE.url}/#org`,
        name: SITE.name,
        alternateName: SITE.alternateNames,
        url: SITE.url,
        description: SITE.summary,
        logo: { "@type": "ImageObject", url: `${SITE.url}${SITE.logo}`, width: 512, height: 512 },
      },
      {
        "@type": "WebPage",
        "@id": `${SITE.url}/#webpage`,
        url: SITE.url,
        name: `${SITE.name}: Free Online Puzzle Games`,
        description: SITE.description,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#org` },
        primaryImageOfPage: `${SITE.url}/opengraph-image`,
        inLanguage: "en",
      },
      {
        "@type": "ItemList",
        name: "Games on Oolo",
        itemListElement: liveGames.map((g, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: g.title,
          url: `${SITE.url}${gamePath(g.slug)}`,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE.url}/#faq`,
        mainEntity: FAQ.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <HomeView fontClass={jakarta.className}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </HomeView>
  );
}
