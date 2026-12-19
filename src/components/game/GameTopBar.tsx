import Link from "next/link";
import GameIcon from "@/components/GameIcon";
import FullscreenToggle from "@/components/FullscreenToggle";
import SettingsButton from "@/components/settings/SettingsButton";
import { gamePath } from "@/games/links";
import HowToPlayButton from "./HowToPlayButton";
import { ImmersiveButton } from "./Immersive";
import InstallAppButton from "@/components/pwa/InstallAppButton";
import { SITE } from "@/lib/site";
import ProfileButton from "@/components/player/ProfileButton";
import GameLeaderboard from "@/components/player/GameLeaderboard";

const ICON_BTN = "gbar-btn grid h-10 w-8 sm:w-9 place-items-center rounded-lg";
const HOWTO_BTN = "gbar-btn flex h-10 w-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg sm:w-auto sm:px-2.5";

/**
 * The bar above every game, the same on each one but for the game's icon, name and rules. PlayPage draws it: the Oolo
 * logo (home) and a "Games › <game>" trail back to the home page's game list and the game's guide page, then this game's
 * leaderboard, how-to, install, settings, full screen and immersive mode as same-size buttons.
 */
export default function GameTopBar({ slug, name, howTo }: { slug: string; name: string; /** The rules, shown in a popup by the "How to play" button. */ howTo: string[] }) {
  return (
    <header id="top" className="gbar flex h-14 flex-none items-center gap-1 border-b px-2 sm:gap-3 sm:px-5">
      <Link href="/" aria-label={`${SITE.name} home`} className="flex shrink-0 items-center rounded-lg p-1 transition-opacity hover:opacity-80">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="site-logo-light h-4 w-auto sm:h-6" src="/home/logo-light.svg" alt={SITE.name} width={66} height={24} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="site-logo-dark h-4 w-auto sm:h-6" src="/home/logo-dark.svg" alt={SITE.name} width={66} height={24} />
      </Link>
      <span aria-hidden className="hidden h-5 w-px shrink-0 bg-current opacity-15 sm:block" />
      {/* Both labels share one baseline (items-baseline, leading-none); the chevron is centred between them. */}
      <nav aria-label="Breadcrumb" className="flex min-w-0 flex-1 items-baseline gap-1.5 leading-none">
        {/* On phones the logo already leads home, so the trail is dropped to give the game's name the room. */}
        <Link href="/#games" className="gbar-btn hidden shrink-0 rounded-md px-1 py-1 text-[14px] leading-none font-medium sm:inline">
          Games
        </Link>
        <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="hidden shrink-0 self-center opacity-35 sm:block">
          <path d="m9 6 6 6-6 6" />
        </svg>
        <GameIcon slug={slug} size={24} className="hidden self-center sm:block" />
        <Link href={gamePath(slug)} title={`About ${name}`} className="font-display min-w-0 truncate py-1 text-[16px] leading-none font-semibold hover:underline sm:text-[17px]">
          {name}
        </Link>
      </nav>

      <nav aria-label="Game options" className="flex shrink-0 items-center gap-0.5">
        <GameLeaderboard slug={slug} name={name} className={HOWTO_BTN} />
        <HowToPlayButton slug={slug} name={name} steps={howTo} className={HOWTO_BTN} />
        <InstallAppButton size={18} labelClassName="sr-only" className={ICON_BTN} />
        <SettingsButton size={18} className={ICON_BTN} />
        {/* Phones have room for one of the two: immersive mode, which is full screen as well. */}
        <FullscreenToggle size={18} className={`${ICON_BTN} max-sm:hidden!`} />
        <ImmersiveButton size={18} className={ICON_BTN} />
        <ProfileButton className="gbar-btn ml-0.5 rounded-lg" />
      </nav>
    </header>
  );
}
