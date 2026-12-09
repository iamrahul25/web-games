import Link from "next/link";
import FullscreenToggle from "@/components/FullscreenToggle";
import ThemeToggle from "@/components/ThemeToggle";
import InstallAppButton from "@/components/pwa/InstallAppButton";
import { SITE } from "@/lib/site";

const ICON_BTN = "gbar-btn grid h-9 w-8 place-items-center rounded-lg sm:w-9";

/**
 * The bar above every game: the Oolo logo (home) and a "Web games › <game>" trail, then how-to, install, theme and
 * full screen as same-size icon buttons.
 */
export default function GameTopBar({ name }: { name: string }) {
  return (
    <header id="top" className="gbar flex h-14 items-center gap-2 border-b px-3 sm:gap-3 sm:px-5">
      <Link href="/" aria-label={`${SITE.name} home`} className="flex shrink-0 items-center rounded-lg p-1 transition-opacity hover:opacity-80">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="site-logo-light h-5 w-auto sm:h-6" src="/home/logo-light.svg" alt={SITE.name} width={66} height={24} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="site-logo-dark h-5 w-auto sm:h-6" src="/home/logo-dark.svg" alt={SITE.name} width={66} height={24} />
      </Link>
      <span aria-hidden className="h-5 w-px shrink-0 bg-current opacity-15" />
      {/* Both labels share one baseline (items-baseline, leading-none); the chevron is centred between them. */}
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-baseline gap-1.5 leading-none">
        <Link href="/#games" className="gbar-btn shrink-0 rounded-md px-1 py-1 text-[14px] leading-none font-medium">
          <span className="sm:hidden">Games</span>
          <span className="hidden sm:inline">Web games</span>
        </Link>
        <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 self-center opacity-35">
          <path d="m9 6 6 6-6 6" />
        </svg>
        <a href="#top" aria-current="page" className="font-display min-w-0 truncate py-1 text-[17px] leading-none font-semibold">
          {name}
        </a>
      </nav>

      <nav aria-label="Game options" className="flex shrink-0 items-center gap-0.5">
        <a href="#about" aria-label="How to play" title="How to play" className="gbar-btn flex h-9 w-8 items-center justify-center gap-1.5 rounded-lg sm:w-auto sm:px-2.5">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="12" r="9" />
            <path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6M12 17h.01" />
          </svg>
          <span className="hidden text-sm font-medium sm:inline">How to play</span>
        </a>
        <InstallAppButton size={18} labelClassName="sr-only" className={ICON_BTN} />
        <ThemeToggle size={18} className={ICON_BTN} />
        <FullscreenToggle size={18} className={ICON_BTN} />
      </nav>
    </header>
  );
}
