import Link from "next/link";
import { LIVE_GAMES } from "@/games/registry";
import { GAME_SEO } from "@/games/seo";
import { SITE } from "@/lib/site";
import BackToTop from "./BackToTop";
import { fullFaq } from "./gameJsonLd";

/**
 * `n` other live games: the best tag matches, then the next two in the registry.
 * Reading the registry as a loop starting after `slug` spreads tag ties around, and
 * the two neighbour links mean every game is linked from at least two others.
 */
function relatedGames(slug: string, n = 4) {
  const at = LIVE_GAMES.findIndex((g) => g.slug === slug);
  const self = LIVE_GAMES[at];
  const tags = new Set(self?.tags.filter((t) => t !== "Puzzle" && t !== "Brain") ?? []);
  const others = [...LIVE_GAMES.slice(at + 1), ...LIVE_GAMES.slice(0, at)];
  const shared = (g: (typeof others)[number]) => g.tags.filter((t) => tags.has(t)).length;
  const neighbours = others.slice(0, 2);
  const similar = others
    .slice(2)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, n - neighbours.length);
  return [...similar, ...neighbours];
}

const H2 = "font-display mt-12 text-2xl font-bold tracking-tight";

/** The "About / Features / How to play / Tips / FAQ / More games" section under every game, in one shared style. */
export default function GameAbout({
  slug,
  name,
  description,
  howTo,
  faq,
}: {
  slug: string;
  name: string;
  description: string;
  howTo: string[];
  faq: { q: string; a: string }[];
}) {
  const seo = GAME_SEO[slug];
  const questions = fullFaq(slug, faq);
  const related = relatedGames(slug);
  const entry = LIVE_GAMES.find((g) => g.slug === slug);

  return (
    <article id="about" className="scroll-mt-4 border-t border-(--s-line) bg-(--s-bg) px-5 py-14 text-(--s-text)">
      <div className="mx-auto max-w-2xl">
        <nav aria-label="Breadcrumb" className="text-sm text-(--s-sub)">
          <Link href="/" className="hover:text-(--s-text)">
            {SITE.name}
          </Link>{" "}
          / <span className="text-(--s-text)">{name}</span>
        </nav>

        <h2 className="font-display mt-4 text-3xl font-bold tracking-tight">About {name}</h2>
        {seo && <p className="mt-2 text-sm font-semibold tracking-wide text-(--s-accent) uppercase">Free online {seo.kind}</p>}
        <p className="mt-3 text-lg text-(--s-sub)">{description}</p>
        {seo?.intro.map((p) => (
          <p key={p} className="mt-4 text-(--s-sub)">
            {p}
          </p>
        ))}

        {entry && (
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Price", "Free"],
              ["Levels", entry.levels ? String(entry.levels) : "Many"],
              ["Players", "1"],
              ["Plays on", "Phone, tablet, PC"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-(--s-surface) px-4 py-3 ring-1 ring-(--s-line)">
                <dt className="text-xs text-(--s-sub)">{k}</dt>
                <dd className="font-display mt-0.5 font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        )}

        {seo && (
          <>
            <h2 className={H2}>Features</h2>
            <ul className="mt-4 space-y-2">
              {seo.features.map((f) => (
                <li key={f} className="flex gap-3 text-(--s-sub)">
                  <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-(--s-accent)" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        <h2 className={H2}>How to play {name}</h2>
        <ol className="mt-4 space-y-3">
          {howTo.map((s, i) => (
            <li key={s} className="flex gap-3 text-(--s-sub)">
              <span className="font-display grid h-7 w-7 shrink-0 place-items-center rounded-full bg-(--s-surface) text-sm font-bold text-(--s-text) ring-1 ring-(--s-line)">
                {i + 1}
              </span>
              <span className="pt-0.5">{s}</span>
            </li>
          ))}
        </ol>
        <BackToTop />

        {seo && (
          <>
            <h2 className={H2}>Tips and strategy</h2>
            <ul className="mt-4 space-y-3">
              {seo.tips.map((t) => (
                <li key={t} className="rounded-xl bg-(--s-surface) px-4 py-3 text-(--s-sub) ring-1 ring-(--s-line)">
                  {t}
                </li>
              ))}
            </ul>
          </>
        )}

        <h2 className={H2}>{name} FAQ</h2>
        <dl className="mt-4 divide-y divide-(--s-line) rounded-2xl ring-1 ring-(--s-line)">
          {questions.map((f) => (
            <div key={f.q} className="px-5 py-4">
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-1 text-(--s-sub)">{f.a}</dd>
            </div>
          ))}
        </dl>

        {related.length > 0 && (
          <>
            <h2 className={H2}>More games like {name}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {related.map((g) => (
                <li key={g.slug}>
                  <Link
                    href={`/games/${g.slug}`}
                    className="block h-full rounded-xl bg-(--s-surface) px-4 py-3 ring-1 ring-(--s-line) transition hover:ring-(--s-accent)"
                  >
                    <span className="font-display font-bold text-(--s-text)">{g.title}</span>
                    <span className="mt-1 block text-sm text-(--s-sub)">{g.tagline}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-10">
          <Link href="/#games" className="font-semibold text-(--s-accent) hover:underline">
            ← All free games on {SITE.name}
          </Link>
        </p>
      </div>
    </article>
  );
}
