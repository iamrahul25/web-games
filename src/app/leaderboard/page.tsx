import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import LeaderboardView from "@/components/player/LeaderboardView";
import HomeHeader from "@/components/home/HomeHeader";
import SiteFooter from "@/components/SiteFooter";
import WeeklyChallenge from "@/components/player/WeeklyChallenge";
import JsonLd from "@/components/seo/JsonLd";
import { pageLd, pageMetadata, type SitePage } from "@/lib/pageMeta";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const PAGE: SitePage = {
  path: "/leaderboard",
  title: "Leaderboard: Weekly Online Game Rankings",
  crumb: "Leaderboard",
  description: "The top Oolo Games players today, this week, this month and of all time, plus the longest daily streaks and the best players of every game.",
  keywords: ["online game leaderboard", "weekly game challenge", "online game rankings", "Oolo leaderboard"],
};

export const metadata: Metadata = pageMetadata(PAGE);

export default function LeaderboardPage() {
  return (
    <div className={`home ${figtree.className} min-h-dvh`}>
      <HomeHeader />
      <LeaderboardView />
      <WeeklyChallenge />
      <SiteFooter />
      <JsonLd graph={pageLd(PAGE)} />
    </div>
  );
}
