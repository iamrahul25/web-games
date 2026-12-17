import Link from "next/link";
import { SITE } from "@/lib/site";

/** The footer of the guide pages and the all-games page. */
export default function SiteFooter() {
  return (
    <footer className="home-line home-sub border-t py-8 text-center text-sm">
      © {SITE.name} · oolo.live · {SITE.tagline}
      <nav aria-label="Footer" className="mt-2 flex justify-center gap-4">
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <Link href="/games" className="hover:underline">
          All games
        </Link>
        <Link href="/feedback" className="hover:underline">
          Feedback
        </Link>
        <Link href="/privacy" className="hover:underline">
          Privacy
        </Link>
        <Link href="/terms" className="hover:underline">
          Terms
        </Link>
      </nav>
    </footer>
  );
}
