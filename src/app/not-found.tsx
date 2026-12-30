import type { Metadata } from "next";
import Link from "next/link";
import SettingsButton from "@/components/settings/SettingsButton";
import SiteFooter from "@/components/SiteFooter";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

// Old links (from the domain's previous chat app) land here. A real 404 lets search engines drop them,
// while visitors get pointed to the games.
export default function NotFound() {
  return (
    <div className="home flex flex-col">
      <main className="relative grid flex-1 place-items-center px-5 py-20 text-center text-(--s-text)">
        <SettingsButton className="grid place-items-center absolute top-4 right-4 h-10 w-10 rounded-[10px] border border-(--s-line) text-(--s-text) transition hover:bg-(--s-surface)" />
        <div className="max-w-md">
          <p className="font-display text-7xl font-bold text-(--s-accent)">404</p>
          <h1 className="font-display mt-4 text-3xl font-bold">This page doesn&apos;t exist</h1>
          <p className="mt-3 text-(--s-sub)">
            {SITE.name} is a website of free games of every kind that you play in your browser. The page you were looking for isn&apos;t
            here, but the games are.
          </p>
          <Link
            href="/"
            className="mt-8 inline-block rounded-[10px] bg-[#1072ED] px-7 py-3 text-lg font-semibold text-white transition hover:bg-[#0b63d4]"
          >
            Play free games
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
