import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import FeedbackView from "@/components/feedback/FeedbackView";
import HomeHeader from "@/components/home/HomeHeader";
import SiteFooter from "@/components/SiteFooter";
import JsonLd from "@/components/seo/JsonLd";
import { pageLd, pageMetadata, type SitePage } from "@/lib/pageMeta";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const PAGE: SitePage = {
  path: "/feedback",
  title: "Feedback & Suggestions",
  crumb: "Feedback",
  description: "Send Oolo Games a suggestion, a bug report, a game idea or any feedback, and read what other players asked for and our replies.",
  keywords: ["Oolo feedback", "game suggestions", "report a bug", "game ideas"],
};

export const metadata: Metadata = pageMetadata(PAGE);

export default function FeedbackPage() {
  return (
    <div className={`home ${figtree.className} min-h-dvh`}>
      <HomeHeader />
      <FeedbackView />
      <SiteFooter />
      <JsonLd graph={pageLd(PAGE)} />
    </div>
  );
}
