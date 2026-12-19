import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata, Viewport } from "next";
import { Fredoka, Geist } from "next/font/google";
import { SITE } from "@/lib/site";
import { PWA_INIT } from "@/lib/pwa";
import PwaShell from "@/components/pwa/PwaShell";
import Telemetry from "@/components/telemetry/Telemetry";
import PlayerLayer from "@/components/player/PlayerLayer";
import PerfGate from "@/components/perf/PerfGate";
import { Suspense } from "react";
import "./globals.css";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });

// Search-console ownership tokens. Set these in the hosting env (e.g. Vercel) once you have them.
// Bing Webmaster Tools (also verified by public/BingSiteAuth.xml). Public by design; the env var can override it.
const verificationOther: Record<string, string> = {
  "msvalidate.01": process.env.BING_SITE_VERIFICATION || "A94AD75F59FFF2931943ABDB38AB545C",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s · ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: SITE.keywords,
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  category: "games",
  classification: "Games",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: verificationOther,
  },
  appleWebApp: { capable: true, title: "Oolo", statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false, email: false, address: false },
  openGraph: {
    siteName: SITE.name,
    type: "website",
    url: SITE.url,
    locale: "en_US",
    title: SITE.title,
    description: SITE.description,
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
};

export const viewport: Viewport = {
  themeColor: "#0c0818",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

/** Applies the saved light/dark and website size choices before first paint (no saved choice: the device's theme, normal size). */
const THEME_INIT = `try{var t=localStorage.getItem("oolo:theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t;var z=localStorage.getItem("oolo:size");if(z==="small"||z==="large"||z==="xlarge")document.documentElement.dataset.size=z}catch(e){}`;

/**
 * No stray text caret: a click (or an in-page jump like "#trending") outside a text field must not leave a blinking
 * text cursor in the page, which Chrome does when caret browsing (F7) is on. Real selections and text fields are left alone.
 * The focused element has to be checked too: for a caret inside an input, Chrome gives the input's parent as the anchor.
 * Clearing that caret after each key leaves the field focused but no longer editable.
 */
const NO_STRAY_CARET = `(function(){function c(){var s=getSelection();if(!s||s.type!=="Caret")return;var a=document.activeElement;if(a&&a.matches("input,textarea"))return;var n=s.anchorNode,e=n&&(n.nodeType===1?n:n.parentElement);if(e&&e.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])'))return;s.removeAllRanges()}function l(){setTimeout(c,0)}document.addEventListener("pointerup",l,true);document.addEventListener("click",l,true);document.addEventListener("keyup",l,true);addEventListener("hashchange",l);addEventListener("focus",l)})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${geist.variable} ${fredoka.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <script dangerouslySetInnerHTML={{ __html: PWA_INIT }} />
        <script dangerouslySetInnerHTML={{ __html: NO_STRAY_CARET }} />
      </head>
      {/* browser extensions such as Grammarly add attributes to <body> before React hydrates; this only silences
          attribute mismatches on this one element, not in its children */}
      <body className="min-h-full bg-[#0c0818] text-white" suppressHydrationWarning>
        {children}
        <PwaShell />
        <Suspense fallback={null}>
          <Telemetry />
        </Suspense>
        <PlayerLayer />
        <Suspense fallback={null}>
          <PerfGate />
        </Suspense>
      </body>
      {SITE.gaId && <GoogleAnalytics gaId={SITE.gaId} />}
    </html>
  );
}
