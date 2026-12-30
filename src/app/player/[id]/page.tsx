import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import { Suspense } from "react";
import { PlayerProfileView } from "@/components/player/ProfileView";
import HomeHeader from "@/components/home/HomeHeader";
import SiteFooter from "@/components/SiteFooter";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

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
    <div className={`home ${figtree.className} min-h-dvh`}>
      {/* The header reads the URL, which a page with an id in it only knows at request time. */}
      <Suspense fallback={<div className="home-header home-line h-[104px] border-b xl:h-16" />}>
        <HomeHeader />
      </Suspense>
      <Suspense
        fallback={
          <main className="pl-page mx-auto w-full max-w-[1120px] px-4 pt-6 pb-20 sm:px-8 sm:pt-8" aria-busy>
            <div className="pl-skel h-[220px] rounded-3xl" />
          </main>
        }
      >
        <Profile params={params} />
      </Suspense>
      <SiteFooter />
    </div>
  );
}
