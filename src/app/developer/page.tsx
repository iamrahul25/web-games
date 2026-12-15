import type { Metadata } from "next";
import { Figtree } from "next/font/google";
import DeveloperApp from "./dashboard/DeveloperApp";

const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Developer",
  description: "Analytics and testing tools for Oolo Games.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function DeveloperPage() {
  return <DeveloperApp navFont={figtree.className} />;
}
