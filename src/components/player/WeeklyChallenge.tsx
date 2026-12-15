/**
 * The weekly leaderboard as a dated competition: when this week's round runs, in words for the page and as
 * schema.org Event data. The "This week" board really does start again every Monday (UTC), see backend/src/lib.
 */
import { cacheLife } from "next/cache";
import JsonLd from "@/components/seo/JsonLd";
import { SITE } from "@/lib/site";

const DAY = 86_400_000;
const part = (t: number, options: Intl.DateTimeFormatOptions) => new Date(t).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

/** Monday 00:00 UTC to the last second of Sunday. */
export async function weeklyRound() {
  "use cache";
  cacheLife("hours");

  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const start = today - ((now.getUTCDay() + 6) % 7) * DAY;
  const end = start + 7 * DAY - 1000;
  const oneMonth = new Date(start).getUTCMonth() === new Date(end).getUTCMonth();
  return {
    start,
    end,
    /** "14 to 20 Dec", "28 Dec to 3 Jan" */
    short: `${part(start, { day: "numeric", ...(!oneMonth && { month: "short" }) })} to ${part(end, { day: "numeric", month: "short" })}`,
    /** "Monday 14 to Sunday 20 December" */
    long: `${part(start, { weekday: "long" })} ${part(start, { day: "numeric", ...(!oneMonth && { month: "long" }) })} to ${part(end, { weekday: "long" })} ${part(end, { day: "numeric", month: "long" })}`,
  };
}

export default function WeeklyChallenge({ start, end }: { start: number; end: number }) {
  const url = `${SITE.url}/leaderboard`;
  return (
    <JsonLd
      graph={[
        {
          "@type": "Event",
          "@id": `${url}#weekly-${new Date(start).toISOString().slice(0, 10)}`,
          name: "Oolo Weekly Puzzle Challenge",
          description:
            "A free online competition: clear puzzle levels on Oolo Games while signed in, earn points and climb this week's leaderboard. A new round starts every Monday (UTC).",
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
  );
}
