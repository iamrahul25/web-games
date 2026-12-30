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

/** The top of the guide page, from one edge of the window to the other: the game on the left, its name and buttons on the right. In wide windows the text leaves room at its end for GuideFacts. All of it is one link to the game: the Play button's link covers the whole banner. */
export default function GuideHero({ slug, name, kind, text, play, rich }: { slug: string; name: string; kind?: string; text: string; play: string; rich: RichGuide }) {
  return (
    <section className="guide-hero guide-hero-top relative -mx-4 grid overflow-hidden sm:-mx-8 md:grid-cols-[minmax(0,46%)_minmax(0,1fr)] lg:-mx-[60px] min-[94rem]:grid-cols-[minmax(0,42%)_minmax(0,1fr)]">
      <div className="order-2 flex flex-col justify-center px-4 py-5 sm:p-8 lg:py-10 lg:pr-[60px] lg:pl-10 min-[94rem]:pr-[364px] min-[113rem]:pr-[420px]">
        <div className="flex items-center gap-3.5 sm:gap-5">
          <GameIcon slug={slug} size={68} className="rounded-2xl" />
          <h1 className="min-w-0 text-[34px] leading-none font-extrabold tracking-tight sm:text-5xl xl:text-6xl min-[94rem]:text-5xl min-[113rem]:text-6xl">{name}</h1>
        </div>
        {kind && <p className="guide-title mt-4 text-lg leading-snug font-bold sm:text-xl" style={{ "--tone": "#c2255c" } as CSSProperties}>Free online {kind}</p>}
        <p className="home-sub mt-1.5 max-w-2xl text-base sm:text-lg">{text}</p>

        <ul className="mt-4 flex flex-wrap gap-2" style={{ "--tone": "#15803d" } as CSSProperties}>
          {PROMISES.map(([icon, label]) => (
            <li key={label} className="home-chip flex items-center gap-1.5 rounded-full py-1.5 pr-3 pl-2.5 text-sm font-bold">
              <GuideIcon name={icon} size={17} className="guide-title" />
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

      <div className="guide-hero-screen relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[400px]" style={{ background: rich.screen }}>
        <CardPreview slug={slug} eager className="absolute inset-0 block" />
      </div>
    </section>
  );
}
