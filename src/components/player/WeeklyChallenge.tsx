/**
 * The weekly leaderboard as a dated competition: what it is and when this week's round runs, with the same facts as
 * schema.org Event data. The "This week" board really does start again every Monday (UTC), see backend/src/lib.
 */
import { cacheLife } from "next/cache";
import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import { SITE } from "@/lib/site";

const DAY = 86_400_000;
const date = (t: number) => new Date(t).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function WeeklyChallenge() {
  "use cache";
  cacheLife("hours");

  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const start = today - ((now.getUTCDay() + 6) % 7) * DAY;
  const end = start + 7 * DAY - 1000;
  const url = `${SITE.url}/leaderboard`;
  const name = "Oolo Weekly Challenge";
  const about = "A free online competition: clear levels and finish runs in any game on Oolo Games while signed in, earn points and climb this week's leaderboard. A new round starts every Monday (UTC).";

  return (
    <section aria-labelledby="weekly-heading" className="pl-page mx-auto w-full max-w-[880px] px-4 pb-16 sm:px-8">
      <div className="pl-card p-5 sm:p-6">
        <h2 id="weekly-heading" className="text-[20px] font-extrabold">
          {name}
        </h2>
        <p className="pl-muted mt-1 text-[14px]">
          This round runs from <time dateTime={new Date(start).toISOString()}>{date(start)}</time> to <time dateTime={new Date(end).toISOString()}>{date(end)}</time> (UTC), online at
          oolo.live.
        </p>
        <p className="pl-muted mt-2 text-[14px]">{about} Every level cleared is worth 50 points, plus 25 for each star. Finishing an endless run, or winning a cleared level again, is worth 50 once a day in each game. Free to enter.</p>
        <Link href="/games" className="pl-link mt-3 inline-block text-[14px] font-semibold">
          Pick a game and start scoring →
        </Link>
      </div>
      <JsonLd
        graph={[
          {
            "@type": "Event",
            "@id": `${url}#weekly-${new Date(start).toISOString().slice(0, 10)}`,
            name,
            description: about,
            startDate: new Date(start).toISOString(),
            endDate: new Date(end).toISOString(),
            eventStatus: "https://schema.org/EventScheduled",
            eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
            location: { "@type": "VirtualLocation", url },
            image: [`${SITE.url}/opengraph-image`],
            organizer: { "@type": "Organization", name: SITE.name, url: SITE.url },
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD", url, availability: "https://schema.org/InStock", validFrom: new Date(start).toISOString() },
          },
        ]}
      />
    </section>
  );
}
