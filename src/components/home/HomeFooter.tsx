import Link from "next/link";
import { playPath } from "@/games/links";
import { SITE } from "@/lib/site";
import { CATEGORIES, FOOTER_GAMES } from "./catalog";
import { Logo } from "./parts";

const SHOWN = ["puzzle", "brain", "logic", "physics", "relaxing"];

interface Target {
  href: string;
  onClick?: (e: React.MouseEvent) => void;
}

/** The footer. Category links open the All games grid on the home page, narrowed to that category. */
export default function HomeFooter({ category, about }: { category: (id: string) => Target; about: Target }) {
  return (
    <footer className="foot">
      <div className="foot-in">
        <div className="foot-brand">
          <Logo />
          <p className="foot-tag">{SITE.tagline}</p>
          <p className="foot-p">Free puzzle games you play in your browser on phone, tablet or computer, with no download or account.</p>
        </div>
        <div>
          <h3>Categories</h3>
          <ul>
            {CATEGORIES.filter((c) => SHOWN.includes(c.id)).map((c) => (
              <li key={c.id}>
                <Link {...category(c.id)}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Popular games</h3>
          <ul>
            {FOOTER_GAMES.map((g) => (
              <li key={g.slug}>
                <Link href={playPath(g.slug)}>{g.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="fc3">
          <h3>Oolo</h3>
          <ul>
            <li>
              <Link {...about}>About</Link>
            </li>
            <li>
              <Link href="/games">All games</Link>
            </li>
            <li>
              <Link href="/leaderboard">Leaderboard</Link>
            </li>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
            <li>
              <Link href="/terms">Terms</Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="foot-b">oolo.live · Free browser puzzle games</div>
    </footer>
  );
}
