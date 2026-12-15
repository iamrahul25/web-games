import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Suspense } from "react";
import Shell from "@/components/home/Shell";
import { PlayerProfileView, ProfileSkeleton } from "@/components/player/ProfileView";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Player profile",
  description: "An Oolo player's profile: levels cleared, stars, streaks and badges across every game.",
  // Player pages change all the time and carry little for search: keep them out of the index.
  robots: { index: false, follow: true },
};

async function Profile({ params }: { params: PageProps<"/player/[id]">["params"] }) {
  const { id } = await params;
  return <PlayerProfileView id={id} />;
}

export default function PlayerPage({ params }: PageProps<"/player/[id]">) {
  return (
    <Shell fontClass={jakarta.className}>
      <Suspense fallback={<ProfileSkeleton />}>
        <Profile params={params} />
      </Suspense>
    </Shell>
  );
}
