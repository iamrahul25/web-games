import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import JsonLd from "@/components/seo/JsonLd";
import { pageLd, pageMetadata, type SitePage } from "@/lib/pageMeta";
import { SITE } from "@/lib/site";

const PAGE: SitePage = {
  path: "/terms",
  title: "Terms of Use",
  description: `The rules for playing the free online puzzle games on ${SITE.name}: what you may do, how accounts and leaderboards work, and how to stop using them.`,
};

export const metadata: Metadata = pageMetadata(PAGE);

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="12 December 2026">
      <JsonLd graph={pageLd(PAGE)} />
      <p>
        By playing on {SITE.name} ({SITE.url.replace("https://", "")}) you agree to these terms. They are short: please
        read them.
      </p>

      <h2>The games</h2>
      <p>
        The games are free to play in your browser. We may change, add or remove games and levels at any time. The
        games, their art, levels and code belong to {SITE.name}; you may not copy or republish them.
      </p>

      <h2>Accounts</h2>
      <p>
        You can sign in with your Google account to save your progress. Keep your Google account secure: anything done
        while signed in to your account is treated as yours. You can stop using your account and ask us to delete it at
        any time.
      </p>

      <h2>Fair play</h2>
      <p>
        Scores, ranks and leaderboards should reflect real play. Do not use scripts, modified game files or any other
        trick to fake results, and do not try to disrupt the site or its servers. We may remove results, hide players
        from leaderboards or close accounts that break these rules.
      </p>

      <h2>No guarantees</h2>
      <p>
        The site is provided as it is. We do our best to keep it running and your progress safe, but we cannot promise
        it will always be available or free of errors, and we are not liable for lost progress.
      </p>

      <h2>Privacy</h2>
      <p>
        How we handle your data is described in our <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms. The date above shows the latest version; continuing to play means you accept it.</p>
    </LegalPage>
  );
}
