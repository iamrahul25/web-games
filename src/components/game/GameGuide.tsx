import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import GameIcon from "@/components/GameIcon";
import GameTiles from "@/components/GameTiles";
import { PREVIEWS } from "@/components/home/previews";
import { GAME_GUIDES } from "@/games/guides";
import { gamePath, playPath, popularGames, relatedGames } from "@/games/links";
import { GAME_PAGES } from "@/games/pages";
import { LIVE_GAMES } from "@/games/registry";
import { GAME_SEO } from "@/games/seo";
import { fullFaq, gameCrumbs } from "./gameJsonLd";

const H2 = "mt-12 scroll-mt-28 xl:scroll-mt-20 text-[26px] leading-tight font-bold";
const PLAY_BTN = "home-press inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#1072ED] px-7 py-3 text-lg font-semibold text-white hover:bg-[#0b63d4]";

function PlayIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8 5.5v13l10.5-6.5z" />
    </svg>
  );
}

/**
 * The guide page of one game: a big game screen that opens the play page, then the article (about, how to play,
 * features, tips, FAQ) and links on to other games.
 */
export default function GameGuide({ slug }: { slug: string }) {
  const page = GAME_PAGES[slug];
  const seo = GAME_SEO[slug];
  const guide = GAME_GUIDES[slug];
  const entry = LIVE_GAMES.find((g) => g.slug === slug);
  const faq = fullFaq(slug);
  const related = relatedGames(slug);
  const popular = popularGames(slug, related);
  // Further similar games, so the search terms lead somewhere the cards above don't.
  const listed = new Set([...related, ...popular].map((g) => g.slug));
  const searches = relatedGames(slug, 16)
    .filter((g) => !listed.has(g.slug))
    .slice(0, 8);
  const Preview = PREVIEWS[slug];
  const play = playPath(slug);

  const sections = [
    ["about", `About ${page.name}`],
    ...(guide ? [["guide", guide.heading]] : []),
    ["how-to-play", "How to play"],
    ...(seo ? [["features", "Features"], ["tips", "Tips"]] : []),
    ["faq", "FAQ"],
  ];

  return (
    <main className="px-4 pt-4 pb-12 sm:px-8 sm:pb-16">
      <div className="mx-auto max-w-5xl">
        <Breadcrumbs items={gameCrumbs(slug)} />

        <div className="mt-4 flex items-center gap-3.5 sm:gap-5">
          <GameIcon slug={slug} size={72} />
          <h1 className="min-w-0 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl">
            {page.name}
            {seo && <span className="home-sub mt-1 block text-lg leading-snug font-semibold tracking-normal sm:text-xl">Free online {seo.kind}</span>}
          </h1>
        </div>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-8">
          <Link href={play} aria-label={`Play ${page.name} free online`} className="home-card home-shine group relative block aspect-[13/10] overflow-hidden rounded-2xl border">
            {Preview && <Preview />}
            <span className="absolute inset-0 grid place-items-center bg-black/20 transition group-hover:bg-black/35">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FDD535] px-8 py-4 text-xl font-bold text-[#0B0B0F] shadow-2xl transition group-hover:scale-105">
                <PlayIcon size={22} />
                Play now
              </span>
            </span>
          </Link>

          <div>
            <p className="text-lg sm:text-xl">{page.short}</p>
            <Link href={play} className={`${PLAY_BTN} mt-4 w-full max-sm:hidden`}>
              <PlayIcon />
              Play {page.name}
            </Link>
            <p className="home-sub mt-2 text-center text-sm">Free · No download · No sign-up</p>
            {entry && (
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {[
                  ["Price", "Free"],
                  ["Levels", entry.levels ? String(entry.levels) : "Endless"],
                  ["Plays on", "Phone, tablet, PC"],
                  ["Type", page.genre.slice(0, 2).join(", ")],
                ].map(([k, v]) => (
                  <div key={k} className="home-card rounded-xl border px-4 py-3">
                    <dt className="home-sub text-xs">{k}</dt>
                    <dd className="mt-0.5 font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        <article className="max-w-3xl text-[17px] leading-relaxed">
          <nav aria-label="On this page" className="mt-8">
            <ul className="flex flex-wrap gap-2 text-sm font-semibold">
              {sections.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="home-chip inline-block rounded-full px-3 py-1.5 hover:underline">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <h2 id="about" className={H2}>
            About {page.name}
          </h2>
          <p className="home-sub mt-3">{page.description}</p>
          {seo?.intro.map((p) => (
            <p key={p} className="home-sub mt-4">
              {p}
            </p>
          ))}

          {guide && (
            <>
              <h2 id="guide" className={H2}>
                {guide.heading}
              </h2>
              {guide.paragraphs.map((p) => (
                <p key={p} className="home-sub mt-3">
                  {p}
                </p>
              ))}
            </>
          )}

          <h2 id="how-to-play" className={H2}>
            How to play {page.name}
          </h2>
          <ol className="mt-4 space-y-3">
            {page.howTo.map((s, i) => (
              <li key={s} className="home-sub flex gap-3">
                <span className="home-chip grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold">{i + 1}</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <Link href={play} className={`${PLAY_BTN} mt-6`}>
            <PlayIcon />
            Try it now
          </Link>

          {seo && (
            <>
              <h2 id="features" className={H2}>
                {page.name} features
              </h2>
              <ul className="home-sub mt-4 list-disc space-y-2 pl-5 marker:text-[#1072ED]">
                {seo.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>

              <h2 id="tips" className={H2}>
                {page.name} tips and strategy
              </h2>
              <ul className="mt-4 space-y-3">
                {seo.tips.map((t) => (
                  <li key={t} className="home-card home-sub rounded-xl border px-4 py-3">
                    {t}
                  </li>
                ))}
              </ul>
            </>
          )}

          <h2 id="faq" className={H2}>
            {page.name} FAQ
          </h2>
          <div className="mt-4 space-y-3">
            {faq.map((f) => (
              <div key={f.q} className="home-card rounded-xl border px-5 py-4">
                <h3 className="font-semibold">{f.q}</h3>
                <p className="home-sub mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </article>

        <section className="home-card mt-12 flex flex-col items-center gap-3 rounded-2xl border px-5 py-8 text-center">
          <p className="text-2xl font-bold">Ready to play {page.name}?</p>
          <p className="home-sub">It opens right here in your browser.</p>
          <Link href={play} className={PLAY_BTN}>
            <PlayIcon />
            Play {page.name} free
          </Link>
        </section>

        <section aria-labelledby="similar-heading">
          <h2 id="similar-heading" className={`${H2} mb-4`}>
            Games like {page.name}
          </h2>
          <GameTiles games={related} />
        </section>

        <section aria-labelledby="popular-heading">
          <h2 id="popular-heading" className={`${H2} mb-4`}>
            Popular games to play next
          </h2>
          <GameTiles games={popular} />
          <p className="mt-5">
            <Link href="/games" className="font-semibold text-[#1072ED] hover:underline">
              See all {LIVE_GAMES.length} free games →
            </Link>
          </p>
        </section>

        <section aria-labelledby="searches-heading">
          <h2 id="searches-heading" className={`${H2} mb-4`}>
            People also search for
          </h2>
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
        </section>
      </div>

      {/* Phones: the Play button stays within reach while the article is being read. */}
      <div className="home-line fixed inset-x-0 bottom-0 z-30 border-t bg-(--h-bg) px-4 py-2.5 sm:hidden">
        <Link href={play} className={`${PLAY_BTN} w-full`}>
          <PlayIcon />
          Play {page.name}
        </Link>
      </div>
    </main>
  );
}
