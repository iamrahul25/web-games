import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Shell from "@/components/home/Shell";
import LeaderboardView from "@/components/player/LeaderboardView";
import WeeklyChallenge, { weeklyRound } from "@/components/player/WeeklyChallenge";
import JsonLd from "@/components/seo/JsonLd";
import { pageLd, pageMetadata, type SitePage } from "@/lib/pageMeta";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const PAGE: SitePage = {
  path: "/leaderboard",
  title: "Leaderboard: Weekly Puzzle Game Rankings",
  crumb: "Leaderboard",
  description: "The top Oolo puzzle players today, this week, this month and of all time, plus the longest daily streaks and a leaderboard for every game.",
  keywords: ["puzzle game leaderboard", "weekly puzzle challenge", "online game rankings", "Oolo leaderboard"],
};

export const metadata: Metadata = pageMetadata(PAGE);

export default async function LeaderboardPage() {
  const week = await weeklyRound();
  return (
    <Shell fontClass={jakarta.className} page="leaderboard">
      <LeaderboardView week={week.short} weekLong={week.long} />
      <WeeklyChallenge start={week.start} end={week.end} />
      <JsonLd graph={pageLd(PAGE)} />
    </Shell>
  );
}
