import Link from "next/link";
import DigDropPreview from "@/components/DigDropPreview";
import TrailPreview from "@/components/TrailPreview";
import ParcelPreview from "@/components/ParcelPreview";
import StardropPreview from "@/components/StardropPreview";
import TwofoldPreview from "@/components/TwofoldPreview";
import WordwindPreview from "@/components/WordwindPreview";
import LumenBoardPreview from "@/components/LumenBoardPreview";
import TumbleBrickPreview from "@/components/TumbleBrickPreview";
import GlazePreview from "@/components/GlazePreview";
import SproutSplashPreview from "@/components/SproutSplashPreview";
import NeonLinkPreview from "@/components/NeonLinkPreview";
import LoopLinePreview from "@/components/LoopLinePreview";
import StillBugPreview from "@/components/StillBugPreview";
import FairSlicePreview from "@/components/FairSlicePreview";
import CritterCratePreview from "@/components/CritterCratePreview";
import SnipIslandPreview from "@/components/SnipIslandPreview";
import PictoSumsPreview from "@/components/PictoSumsPreview";
import BrickBreachPreview from "@/components/BrickBreachPreview";
import DoubleTakePreview from "@/components/DoubleTakePreview";
import CableFixPreview from "@/components/CableFixPreview";
import SizzleSortPreview from "@/components/SizzleSortPreview";
import PrismPopPreview from "@/components/PrismPopPreview";
import { GAMES } from "@/games/registry";
import { FAQ, SITE } from "@/lib/site";

const PREVIEWS: Record<string, React.ComponentType> = {
  "dig-drop": DigDropPreview,
  trail: TrailPreview,
  twofold: TwofoldPreview,
  wordwind: WordwindPreview,
  parcel: ParcelPreview,
  stardrop: StardropPreview,
  "lumen-board": LumenBoardPreview,
  "tumble-brick": TumbleBrickPreview,
  glaze: GlazePreview,
  "sprout-splash": SproutSplashPreview,
  "neon-link": NeonLinkPreview,
  "loop-line": LoopLinePreview,
  "still-bug": StillBugPreview,
  "fair-slice": FairSlicePreview,
  "critter-crate": CritterCratePreview,
  "snip-island": SnipIslandPreview,
  "picto-sums": PictoSumsPreview,
  "brick-breach": BrickBreachPreview,
  "double-take": DoubleTakePreview,
  "cable-fix": CableFixPreview,
  "sizzle-sort": SizzleSortPreview,
  "prism-pop": PrismPopPreview,
};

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
          url: `${SITE.url}/games/${g.slug}`,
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
    <div className="relative min-h-dvh overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#3b1f5e_0%,#1a1033_45%,#0c0818_100%)]" />
        <div className="absolute top-[-10%] left-[10%] h-96 w-96 rounded-full bg-fuchsia-500/15 blur-3xl" />
        <div className="absolute top-[20%] right-[-5%] h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />
      </div>

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link href="/" className="font-display flex items-center gap-2 text-2xl font-bold">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-rose-500 text-lg text-stone-900 shadow-lg shadow-rose-900/40">
            o
          </span>
          {SITE.name}
        </Link>
        <nav aria-label="Main" className="flex text-sm text-white/70">
          <a href="#games" className="rounded-xl px-3 py-2 transition hover:bg-white/10 hover:text-white">
            Games
          </a>
          <a href="#about" className="rounded-xl px-3 py-2 transition hover:bg-white/10 hover:text-white">
            About
          </a>
        </nav>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-20">
        <section className="pt-10 pb-14 text-center sm:pt-16">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-100 ring-1 ring-white/15">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> Free · No download · Play in your browser
          </p>
          <h1 className="font-display mx-auto mt-5 max-w-3xl text-5xl leading-[1.05] font-bold tracking-tight sm:text-7xl">
            Tiny games.{" "}
            <span className="bg-gradient-to-r from-amber-200 via-orange-400 to-rose-400 bg-clip-text text-transparent">Big brain.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">
            Free online puzzle games that take a minute to learn and a lot longer to master. Play instantly in your browser. New
            games are added regularly.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/games/dig-drop"
              className="font-display rounded-3xl bg-gradient-to-b from-amber-300 to-amber-500 px-8 py-4 text-xl font-bold text-stone-900 shadow-[0_8px_0_#92400e,0_20px_40px_-10px_rgba(0,0,0,0.7)] ring-1 ring-amber-200 transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-[0_4px_0_#92400e]"
            >
              ▶ Play Dig &amp; Drop
            </Link>
            <Link
              href="/games/trail"
              className="font-display rounded-3xl bg-white/10 px-8 py-4 text-xl font-bold text-white ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:bg-white/15"
            >
              ▶ Play Trail
            </Link>
          </div>
        </section>

        <section id="games" className="scroll-mt-6">
          <div className="mb-5 flex items-end justify-between">
            <h2 className="font-display text-3xl font-bold">All games</h2>
            <span className="text-sm text-white/50">{GAMES.filter((g) => g.status === "live").length} live · more coming</span>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {GAMES.map((g) =>
              g.status === "live" ? (
                <Link
                  key={g.slug}
                  href={`/games/${g.slug}`}
                  className="group relative overflow-hidden rounded-[28px] bg-white/[0.06] ring-1 ring-white/10 transition duration-300 hover:-translate-y-1.5 hover:bg-white/[0.09] hover:shadow-2xl hover:shadow-amber-900/30 hover:ring-amber-300/40"
                >
                  <div className={`relative aspect-[13/10] overflow-hidden bg-gradient-to-br ${g.accent}`}>
                    <div className="absolute inset-3 overflow-hidden rounded-2xl shadow-inner ring-1 ring-black/20 transition duration-500 group-hover:scale-[1.03]">
                      {(() => {
                        const Preview = PREVIEWS[g.slug];
                        return Preview ? <Preview /> : null;
                      })()}
                    </div>
                    <span className="absolute top-5 left-5 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white uppercase backdrop-blur">
                      New
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-display text-2xl font-bold">{g.title}</h3>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-400 text-stone-900 transition group-hover:scale-110">
                        ▶
                      </span>
                    </div>
                    <p className="mt-1 text-white/70">{g.tagline}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {g.tags.map((t) => (
                        <span key={t} className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/80">
                          {t}
                        </span>
                      ))}
                      {g.levels && <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs text-amber-200">{g.levels} levels</span>}
                    </div>
                  </div>
                </Link>
              ) : (
                <div key={g.slug} className="relative overflow-hidden rounded-[28px] bg-white/[0.03] ring-1 ring-white/5">
                  <div className={`relative grid aspect-[13/10] place-items-center bg-gradient-to-br ${g.accent} opacity-25`}>
                    <span className="font-display text-7xl font-bold text-white/80">?</span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-2xl font-bold text-white/60">{g.title}</h3>
                    <p className="mt-1 text-white/40">{g.tagline}</p>
                  </div>
                </div>
              ),
            )}
          </div>
        </section>

        <section id="about" aria-labelledby="about-heading" className="mt-20 scroll-mt-6">
          <h2 id="about-heading" className="font-display text-3xl font-bold">
            About {SITE.name}
          </h2>
          <p className="mt-3 max-w-3xl text-lg text-white/70">{SITE.summary}</p>

          <h2 className="font-display mt-12 text-3xl font-bold">Frequently asked questions</h2>
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl bg-white/[0.05] p-5 ring-1 ring-white/10 open:bg-white/[0.08]">
                <summary className="font-display flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  <h3>{f.q}</h3>
                  <span aria-hidden className="text-amber-300 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-white/70">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/5 py-8 text-center text-sm text-white/40">
        © {SITE.name} · oolo.live · {SITE.tagline}
      </footer>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
