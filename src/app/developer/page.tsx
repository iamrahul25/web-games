import type { Metadata } from "next";
import Link from "next/link";
import DeveloperPanel from "./DeveloperPanel";

export const metadata: Metadata = {
  title: "Developer",
  description: "Developer settings for testing Oolo Games.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function DeveloperPage() {
  return (
    <main className="mx-auto min-h-dvh max-w-xl px-5 py-8">
      <Link href="/" className="text-sm text-white/60 hover:text-white">
        ← Oolo Games
      </Link>
      <h1 className="font-display mt-6 text-4xl font-bold">Developer</h1>
      <p className="mt-2 text-white/60">Testing switches. They only affect this browser on this device.</p>
      <DeveloperPanel />
    </main>
  );
}
