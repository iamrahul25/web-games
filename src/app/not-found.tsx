import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

// Old links (from the domain's previous chat app) land here. A real 404 lets search engines drop them,
// while visitors get pointed to the games.
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[radial-gradient(ellipse_at_top,#3b1f5e_0%,#1a1033_45%,#0c0818_100%)] px-5 text-center">
      <div className="max-w-md">
        <p className="font-display text-7xl font-bold text-amber-300">404</p>
        <h1 className="font-display mt-4 text-3xl font-bold">This page doesn&apos;t exist</h1>
        <p className="mt-3 text-white/70">
          {SITE.name} is a website of free puzzle games you play in your browser. The page you were looking for isn&apos;t here, but
          the games are.
        </p>
        <Link
          href="/"
          className="font-display mt-8 inline-block rounded-3xl bg-gradient-to-b from-amber-300 to-amber-500 px-7 py-3 text-lg font-bold text-stone-900"
        >
          Play free games
        </Link>
      </div>
    </main>
  );
}
