import type { Metadata } from "next";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";
import DeveloperPanel from "./DeveloperPanel";

export const metadata: Metadata = {
  title: "Developer",
  description: "Developer settings for testing Oolo Games.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function DeveloperPage() {
  return (
    <div className="min-h-dvh bg-(--s-bg) text-(--s-text)">
    <main className="mx-auto max-w-xl px-5 py-8">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm text-(--s-sub) hover:text-(--s-text)">
          ← Oolo Games
        </Link>
        <ThemeToggle className="h-10 w-10 rounded-[10px] border border-(--s-line) transition hover:bg-(--s-surface)" />
      </div>
      <h1 className="font-display mt-6 text-4xl font-bold">Developer</h1>
      <p className="mt-2 text-(--s-sub)">Testing switches. They only affect this browser on this device.</p>
      <DeveloperPanel />
    </main>
    </div>
  );
}
