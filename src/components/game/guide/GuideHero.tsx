import Link from "next/link";
import type { CSSProperties } from "react";
import GameIcon from "@/components/GameIcon";
import CardPreview from "@/components/home/CardPreview";
import type { RichGuide } from "@/games/rich-guides/types";
import GuideIcon from "./icons";
import PlayButton from "./PlayButton";

const PROMISES = [
  ["free", "Free"],
  ["noDownload", "No download"],
  ["noAds", "No ads"],
  ["noSignup", "No sign-up"],
];

/** The top of the guide page. All of it is one link to the game: the Play button's link covers the whole banner. */
export default function GuideHero({ slug, name, kind, text, play, rich }: { slug: string; name: string; kind?: string; text: string; play: string; rich: RichGuide }) {
  return (
    <section className="guide-hero group relative mt-3 grid overflow-hidden rounded-2xl text-white md:grid-cols-[minmax(0,1fr)_minmax(0,46%)]" style={{ "--from": rich.hero[0], "--to": rich.hero[1] } as CSSProperties}>
      <div className="flex flex-col justify-center p-5 max-md:order-2 sm:p-8 lg:p-10">
        <div className="flex items-center gap-3.5 sm:gap-5">
          <GameIcon slug={slug} size={68} className="rounded-2xl shadow-lg ring-2 ring-white/25" />
          <h1 className="min-w-0 text-[34px] leading-none font-extrabold tracking-tight sm:text-5xl xl:text-6xl">{name}</h1>
        </div>
        {kind && <p className="mt-4 text-lg leading-snug font-bold text-[#FDD535] sm:text-xl">Free online {kind}</p>}
        <p className="mt-1.5 max-w-xl text-base text-white/85 sm:text-lg">{text}</p>

        <ul className="mt-4 flex flex-wrap gap-2">
          {PROMISES.map(([icon, label]) => (
            <li key={label} className="flex items-center gap-1.5 rounded-full bg-white/14 py-1.5 pr-3 pl-2.5 text-sm font-bold ring-1 ring-white/25 ring-inset">
              <GuideIcon name={icon} size={17} className="text-[#7CF2A5]" />
              {label}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <PlayButton href={play} cover>
            Play now
          </PlayButton>
          <Link href="#how-to-play" className="relative z-20 inline-flex items-center gap-2 font-bold underline-offset-4 hover:underline">
            <GuideIcon name="question" size={18} />
            How to play
          </Link>
        </div>
      </div>

      <div className="guide-hero-screen relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[400px]">
        <CardPreview slug={slug} eager className="absolute inset-0 block transition duration-500 group-hover:scale-[1.03]" />
      </div>
    </section>
  );
}
