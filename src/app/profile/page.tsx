import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import ProfileView from "@/components/player/ProfileView";
import HomeHeader from "@/components/home/HomeHeader";
import SiteFooter from "@/components/SiteFooter";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Your profile",
  description: "Your Oolo profile: levels cleared, stars, streaks and badges across every game.",
  alternates: { canonical: "/profile" },
  // Each visitor sees their own data: nothing here for search engines.
  robots: { index: false, follow: true },
};

export default function ProfilePage() {
  return (
    <div className={`home ${figtree.className} min-h-dvh`}>
      <HomeHeader />
      <ProfileView />
      <SiteFooter />
    </div>
  );
}
