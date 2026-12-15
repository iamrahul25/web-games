import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Shell from "@/components/home/Shell";
import ProfileView from "@/components/player/ProfileView";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Your profile",
  description: "Your Oolo profile: levels cleared, stars, streaks and badges across every game.",
  alternates: { canonical: "/profile" },
  // Each visitor sees their own data: nothing here for search engines.
  robots: { index: false, follow: true },
};

export default function ProfilePage() {
  return (
    <Shell fontClass={jakarta.className} page="profile">
      <ProfileView />
    </Shell>
  );
}
