import { Figtree } from "next/font/google";
import CategoryLinks from "@/components/CategoryLinks";
import HomeView from "@/components/home/HomeView";
import { inHomeOrder } from "@/games/categories";
import { ROW_PAGES } from "@/games/category-pages";
import { homeLayout } from "@/games/home-layout";
import { gamePath } from "@/games/links";
import { FAQ, SITE } from "@/lib/site";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export default async function Home() {
  const layout = await homeLayout();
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
        name: SITE.title,
        description: SITE.description,
        isPartOf: { "@id": `${SITE.url}/#website` },
        about: { "@id": `${SITE.url}/#org` },
        primaryImageOfPage: `${SITE.url}/opengraph-image`,
        inLanguage: "en",
      },
      {
        "@type": "ItemList",
        name: "Games on Oolo",
        itemListElement: inHomeOrder(layout).map((g, i) => ({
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
    <HomeView fontClass={figtree.className} layout={layout} rowPages={ROW_PAGES} categoryLinks={<CategoryLinks />}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </HomeView>
  );
}
