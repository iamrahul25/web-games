import Link from "next/link";
import type { ReactNode } from "react";
import SettingsButton from "@/components/settings/SettingsButton";
import SiteFooter from "@/components/SiteFooter";

/** Plain reading layout for the privacy policy and terms. */
export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="home">
      <main className="mx-auto max-w-2xl px-5 pt-8 pb-16 text-(--s-text)">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-sm text-(--s-sub) hover:text-(--s-text)">
            ← Oolo Games
          </Link>
          <SettingsButton className="grid place-items-center h-10 w-10 rounded-[10px] border border-(--s-line) transition hover:bg-(--s-surface)" />
        </div>
        <h1 className="font-display mt-6 text-4xl font-bold">{title}</h1>
        <p className="mt-2 text-sm text-(--s-sub)">Last updated {updated}</p>
        <div className="legal mt-8 space-y-4 leading-relaxed [&_h2]:font-display [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_a]:underline">
          {children}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
