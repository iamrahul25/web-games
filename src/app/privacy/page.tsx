import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import JsonLd from "@/components/seo/JsonLd";
import { pageLd, pageMetadata, type SitePage } from "@/lib/pageMeta";
import { SITE } from "@/lib/site";

const PAGE: SitePage = {
  path: "/privacy",
  title: "Privacy Policy",
  description: `What ${SITE.name} collects when you play its free browser games, why it is collected, where it is kept and how to have your account and data deleted.`,
};

export const metadata: Metadata = pageMetadata(PAGE);

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated="25 December 2026">
      <JsonLd graph={pageLd(PAGE)} />
      <p>
        {SITE.name} ({SITE.url.replace("https://", "")}) is a website of free browser games. This page explains what we
        collect when you play, why, and what you can do about it. We do not sell your data and we do not show
        personalised ads.
      </p>

      <h2>When you play without an account</h2>
      <p>Your progress (levels, stars, best times, settings) is saved in your browser&apos;s storage on your device.</p>
      <p>To learn which games people enjoy and where levels are too hard, we also record how the games are played:</p>
      <ul>
        <li>a random ID created in your browser (not linked to your name or device),</li>
        <li>which games you open, which levels you start, win, fail, restart or leave,</li>
        <li>stars, solve time, moves, hints used and active play time.</li>
      </ul>
      <p>
        We use this to improve the games, to show results such as &quot;faster than 80% of players&quot;, and to count
        how many people play. Detailed records are deleted after 45 days, daily activity after 90 days; after that we
        keep only totals that cannot identify anyone.
      </p>

      <h2>When you play with friends online</h2>
      <p>
        The name you type is shown to the people in your room and saved in your browser for next time. If you are signed in,
        your first name is filled in for you, and you can change it. A room, with the
        names and the game in it, is deleted within a few hours. We keep a record of each finished game without names: which game it was, how
        long it took and who won. If you are signed in, your place in it is linked to your account.
      </p>

      <h2>When your phone is the controller</h2>
      <p>
        In Handset, your phone sends the name you type, how it moves and what you tap to the big screen. We pass this on and don&apos;t
        store it; the name is saved in your phone&apos;s browser for next time. To connect the two devices directly, their browsers ask a
        Cloudflare server for their internet address and exchange it with each other.
      </p>

      <h2>When you sign in with Google</h2>
      <p>
        If you choose to sign in, Google shares your name, email address, profile picture and Google account ID with
        us. We use them to create your account, save your progress to it so it works on every device, and (later) to
        show your name on leaderboards. Your play records are then linked to your account,
        and so are the star ratings you give games; other people only see each game&apos;s average. We keep a sign-in cookie on
        your device so you stay signed in; it is used for nothing else.
      </p>

      <h2>Analytics services</h2>
      <p>
        We use Google Analytics and PostHog to understand visits to the site (pages viewed, device type, rough
        location from your IP address) and PostHog session recordings to find bugs. These services set their own
        cookies or storage.
      </p>

      <h2>Where the data is kept</h2>
      <p>
        Account and play data is stored in a MongoDB Atlas database. Analytics data is held by Google and PostHog under
        their own privacy policies.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>You can play every game without an account.</li>
        <li>Clearing your browser&apos;s site data removes your local progress and the random ID.</li>
        <li>
          You can ask us to delete your account and everything linked to it
          {SITE.contactEmail ? (
            <>
              {" "}
              by emailing <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
            </>
          ) : null}
          .
        </li>
      </ul>
      <p>
        Accounts are meant for people aged 13 or over. If you believe a child under 13 has signed in, contact us and we
        will delete the account.
      </p>

      <h2>Changes</h2>
      <p>
        If we change what we collect, we will update this page and the date above. See also our{" "}
        <Link href="/terms">Terms of Use</Link>.
      </p>
    </LegalPage>
  );
}
