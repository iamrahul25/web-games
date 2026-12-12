import type { Metadata } from "next";
import DeveloperApp from "./dashboard/DeveloperApp";

export const metadata: Metadata = {
  title: "Developer",
  description: "Analytics and testing tools for Oolo Games.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function DeveloperPage() {
  return <DeveloperApp />;
}
