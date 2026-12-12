import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import LeaderboardView from "@/components/player/LeaderboardView";
import HomeHeader from "@/components/home/HomeHeader";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "The top Oolo puzzle players this week, this month and of all time, plus the longest daily streaks and the best player of every game.",
  alternates: { canonical: "/leaderboard" },
};

export default function LeaderboardPage() {
  return (
    <div className={`home ${figtree.className} min-h-dvh`}>
      <HomeHeader />
      <LeaderboardView />
    </div>
  );
}
