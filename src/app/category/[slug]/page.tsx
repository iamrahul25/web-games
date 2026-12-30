import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Breadcrumbs, { breadcrumbLd, type Crumb } from "@/components/Breadcrumbs";
import CardPreview from "@/components/home/CardPreview";
import HomeHeader from "@/components/home/HomeHeader";
import JsonLd from "@/components/seo/JsonLd";
import SiteFooter from "@/components/SiteFooter";
import { CATEGORY_PAGES, categoryPath, pageGames, pageGroups, type CategoryPage } from "@/games/category-pages";
import { gamePath, playPath } from "@/games/links";
import { pageMetadata } from "@/lib/pageMeta";
import { SITE } from "@/lib/site";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const find = (slug: string) => CATEGORY_PAGES.find((page) => page.slug === slug);

const crumbs = (page: CategoryPage): Crumb[] => [
  { name: "Home", href: "/" },
  { name: "Games", href: "/games" },
  { name: page.name, href: categoryPath(page.slug) },
];

export function generateStaticParams() {
  return CATEGORY_PAGES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const page = find((await params).slug);
  return page ? pageMetadata({ path: categoryPath(page.slug), title: page.title, description: page.description }) : {};
}

function graph(page: CategoryPage) {
  const url = `${SITE.url}${categoryPath(page.slug)}`;
  return [
    {
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: page.title,
      description: page.description,
      isPartOf: { "@type": "WebSite", "@id": `${SITE.url}/#website`, name: SITE.name, url: SITE.url },
      breadcrumb: { "@id": `${url}#breadcrumb` },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: pageGames(page).map((g, i) => ({ "@type": "ListItem", position: i + 1, name: g.title, url: `${SITE.url}${gamePath(g.slug)}` })),
      },
      inLanguage: "en",
    },
    breadcrumbLd(`${url}#breadcrumb`, crumbs(page)),
  ];
}

async function Category({ params }: Pick<PageProps<"/category/[slug]">, "params">) {
  const page = find((await params).slug);
  if (!page) notFound();
  return (
    <main className="px-4 pt-4 pb-12 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <Breadcrumbs items={crumbs(page)} />
        <h1 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight sm:text-[42px]">{page.heading}</h1>
        {page.intro.map((p) => (
          <p key={p} className="home-sub mt-3 max-w-3xl text-[17px] leading-relaxed">
            {p}
          </p>
        ))}

        {pageGroups(page).map((group, g) => (
          <section key={group.heading} className="mt-8">
            <h2 className="text-2xl font-bold">{group.heading}</h2>
            {group.text && <p className="home-sub mt-0.5">{group.text}</p>}
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
              {group.games.map(({ game, line }) => (
                <li key={game.slug} className="home-card flex gap-3 rounded-xl border p-2.5">
                  {/* As on the home page: the picture starts the game, the name leads to its guide. */}
                  <Link href={playPath(game.slug)} aria-label={`Play ${game.title}`} className="home-game group relative block aspect-[13/10] w-[124px] flex-none self-start overflow-hidden rounded-lg bg-(--h-chip) sm:w-[150px]">
                    <CardPreview slug={game.slug} eager={g === 0} className="absolute inset-0 block transition duration-500 group-hover:scale-[1.06]" />
                  </Link>
                  <div className="min-w-0">
                    <h3 className="text-[17px] leading-tight font-bold">
                      <Link href={gamePath(game.slug)} className="home-link inline-block py-0.5 hover:underline">
                        {game.title}
                      </Link>
                    </h3>
                    <p className="home-sub mt-0.5 text-[15px] leading-snug">{line}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <section aria-labelledby="questions" className="mt-10 max-w-3xl">
          <h2 id="questions" className="text-2xl font-bold">
            Good to know
          </h2>
          {page.faq.map((f) => (
            <div key={f.q} className="mt-4">
              <h3 className="font-semibold">{f.q}</h3>
              <p className="home-sub mt-1 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </section>

        <p className="mt-8">
          <Link href="/games" className="font-semibold text-[#1072ED] hover:underline">
            See all games →
          </Link>
        </p>
      </div>
      <JsonLd graph={graph(page)} />
    </main>
  );
}

/** A page for one kind of game. The slug is read inside Suspense, as on the guide pages, and each page is prerendered whole. */
export default function Page({ params }: PageProps<"/category/[slug]">) {
  return (
    <div className={`home ${figtree.className} min-h-dvh`}>
      <HomeHeader />
      <Suspense fallback={<main className="mx-auto min-h-dvh w-full max-w-5xl px-4 pt-6 sm:px-8" aria-busy />}>
        <Category params={params} />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
