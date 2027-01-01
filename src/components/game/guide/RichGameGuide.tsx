import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import GameIcon from "@/components/GameIcon";
import GameTiles from "@/components/GameTiles";
import { pageOfGame } from "@/games/category-pages";
import { GAME_GUIDES } from "@/games/generated/guides";
import { GAME_SEO } from "@/games/generated/seo";
import { gamePath, playPath, popularGames, relatedGames } from "@/games/links";
import { GAME_PAGES } from "@/games/pages";
import { LIVE_GAMES } from "@/games/registry";
import type { RichGuide } from "@/games/rich-guides/types";
import { fullFaq, gameCrumbs } from "../gameJsonLd";
import GuideCards from "./GuideCards";
import GuideFacts from "./GuideFacts";
import GuideFaq from "./GuideFaq";
import GuideHero from "./GuideHero";
import GuideModes from "./GuideModes";
import GuideSection from "./GuideSection";
import GuideWorld from "./GuideWorld";
import GuideIcon from "./icons";
import PlayButton from "./PlayButton";

/** An icon for each category page (games/category-pages.ts). */
const CATEGORY_ICONS: Record<string, string> = {
  "board-games": "dice",
  "word-and-number-games": "letters",
  "brain-games": "bulb",
  "puzzle-games": "jigsaw",
  "racing-and-sports-games": "flag",
  "two-player-games": "players",
};

/** The visual guide page of one game (src/games/rich-guides/). The other games still have GameGuide. */
export default function RichGameGuide({ slug, rich }: { slug: string; rich: RichGuide }) {
  const page = GAME_PAGES[slug];
  const seo = GAME_SEO[slug];
  const guide = GAME_GUIDES[slug];
  const play = playPath(slug);
  const { art, world } = rich;
  const category = pageOfGame(slug);
  const related = relatedGames(slug);
  const popular = popularGames(slug, related);
  const listed = new Set([...related, ...popular].map((g) => g.slug));
  const searches = relatedGames(slug, 16)
    .filter((g) => !listed.has(g.slug))
    .slice(0, 8);

  const jumps = [
    ["ways-to-play", "Ways to play", "play"],
    ["how-to-play", "How to play", "question"],
    ["about", "About", "info"],
    ...(world ? [["world", world.label, "map"]] : []),
    ...(guide ? [["guide", rich.guideLabel ?? "Guide", "trophy"]] : []),
    ...(seo ? [["features", "Features", "sparkle"], ["tips", "Tips", "bulb"]] : []),
    ["faq", "FAQ", "chat"],
  ];

  return (
    <main className="guide-flat px-4 pt-3 pb-12 sm:px-8 sm:pb-16 lg:px-[60px]">
      <div className="guide-top">
        <Breadcrumbs items={gameCrumbs(slug)} icons={["home", "games", ...(category ? [CATEGORY_ICONS[category.slug] ?? "games"] : []), <GameIcon key="game" slug={slug} size={18} />]} />
        <div className="guide-banner relative mt-3">
          <GuideHero slug={slug} name={page.name} kind={seo?.kind} text={page.short} play={play} rich={rich} />
          <GuideFacts rich={rich} />
        </div>

        <nav aria-label="On this page" className="guide-jumps mt-4">
          <ul className="flex flex-wrap gap-2 text-sm font-semibold">
            {jumps.map(([id, label, icon]) => (
              <li key={id}>
                <a href={`#${id}`} className="home-chip flex items-center gap-1.5 rounded-full py-1.5 pr-3.5 pl-2.5 hover:underline">
                  <GuideIcon name={icon} size={16} />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <GuideSection id="ways-to-play" icon="play" color="#1072ed" title={`Play ${page.name}`}>
        <GuideModes modes={rich.modes} play={play} art={art} />
      </GuideSection>

      <GuideSection id="how-to-play" icon="question" color="#c2255c" title={`How to play ${page.name}?`}>
        <GuideCards texts={page.howTo} icons={rich.stepIcons} art={art} numbered />
      </GuideSection>

      <GuideSection id="about" icon="info" color="#0f766e" title={`About ${page.name}`}>
        <p className="text-lg leading-relaxed font-medium">{page.description}</p>
        {seo && (
          <div className="home-sub mt-4 grid gap-x-10 gap-y-4 leading-relaxed lg:grid-cols-2">
            {seo.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        )}
      </GuideSection>

      {world && (
        <GuideSection id="world" icon="map" color="#c2410c" title={world.title} text={world.text}>
          <GuideWorld groups={world.groups} art={art} />
        </GuideSection>
      )}

      {guide && (
        <GuideSection id="guide" icon="trophy" color="#b7791f" title={guide.heading}>
          <div className="home-sub grid gap-x-10 gap-y-4 leading-relaxed lg:grid-cols-2">
            {guide.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </GuideSection>
      )}

      {seo && (
        <>
          <GuideSection id="features" icon="sparkle" color="#7c3aed" title={`${page.name} features`}>
            <GuideCards texts={seo.features} icons={rich.featureIcons} art={art} columns={2} />
          </GuideSection>
          <GuideSection id="tips" icon="bulb" color="#15803d" title={`${page.name} tips and strategy`}>
            <GuideCards texts={seo.tips} icons={rich.tipIcons} art={art} />
          </GuideSection>
        </>
      )}

      <GuideSection id="faq" icon="chat" color="#0284c7" title={`${page.name} FAQ`}>
        <GuideFaq faq={fullFaq(slug)} />
      </GuideSection>

      <section className="guide-hero relative mt-11 flex flex-col items-center gap-3 rounded-2xl px-5 py-8 text-center text-white" style={{ "--from": rich.hero[0], "--to": rich.hero[1] } as React.CSSProperties}>
        <p className="text-2xl font-extrabold">Ready to play {page.name}?</p>
        <p className="text-white/85">It opens right here in your browser.</p>
        <PlayButton href={play} cover>
          Play {page.name} free
        </PlayButton>
      </section>

      <GuideSection id="similar" icon="games" color="#c026d3" title={`Games like ${page.name}`}>
        <GameTiles games={related} />
      </GuideSection>

      <GuideSection id="popular" icon="flame" color="#ea580c" title="Popular games to play next">
        <GameTiles games={popular} />
        <Link href="/games" className="mt-5 inline-block font-semibold text-(--h-link-hover) hover:underline">
          See all {LIVE_GAMES.length} free games →
        </Link>
      </GuideSection>

      <GuideSection id="searches" icon="search" color="#4f46e5" title="People also search for">
        <ul className="flex flex-wrap gap-2 text-sm font-semibold">
          {searches.map((g) => (
            <li key={g.slug}>
              <Link href={gamePath(g.slug)} className="home-chip flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-2 hover:underline">
                <GameIcon slug={g.slug} size={24} />
                {g.title}: {GAME_SEO[g.slug]?.kind ?? g.tagline}
              </Link>
            </li>
          ))}
        </ul>
      </GuideSection>

      {/* Phones: the Play button stays within reach while the page is being read. */}
      <div className="home-line fixed inset-x-0 bottom-0 z-30 border-t bg-(--h-bg) px-4 py-2 sm:hidden">
        <PlayButton href={play} className="w-full">
          Play {page.name}
        </PlayButton>
      </div>
    </main>
  );
}
