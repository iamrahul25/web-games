import Link from "next/link";
import { SITE } from "@/lib/site";
import BackToTop from "./BackToTop";

/** The "About / How to play / FAQ" section under every game, in one shared style. */
export default function GameAbout({
  name,
  description,
  howTo,
  faq,
}: {
  name: string;
  description: string;
  howTo: string[];
  faq: { q: string; a: string }[];
}) {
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
        <p className="mt-3 text-lg text-(--s-sub)">{description}</p>

        <h2 className="font-display mt-10 text-2xl font-bold tracking-tight">How to play</h2>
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

        <h2 className="font-display mt-10 text-2xl font-bold tracking-tight">FAQ</h2>
        <dl className="mt-4 divide-y divide-(--s-line) rounded-2xl ring-1 ring-(--s-line)">
          {faq.map((f) => (
            <div key={f.q} className="px-5 py-4">
              <dt className="font-semibold">{f.q}</dt>
              <dd className="mt-1 text-(--s-sub)">{f.a}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-10">
          <Link href="/#games" className="font-semibold text-(--s-accent) hover:underline">
            ← More free games on {SITE.name}
          </Link>
        </p>
      </div>
    </article>
  );
}
