"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HERO_CLIPS } from "@/components/home/hero-clips";
import { playPath } from "@/games/links";
import { GAMES } from "@/games/registry";

/** How long one clip fades into the next, in seconds (the same as duration-700 below). Both play meanwhile. */
const FADE = 0.7;

const CLIPS = HERO_CLIPS.map((c) => ({ ...c, title: GAMES.find((g) => g.slug === c.slug)?.title ?? c.slug }));
const file = (c: (typeof CLIPS)[number], ext: string) => `/hero/${c.slug}.${ext}?v=${c.v}`;

/**
 * The gameplay clips behind the hero, one after the other, with the dark layer that keeps the text readable and the
 * name of the game on show, which opens it. They are silent and only run while the hero is on screen. Each clip is
 * downloaded while the one before it plays. People who ask for less motion or less data get the first still picture,
 * and no video is downloaded.
 */
export default function HeroClip({ hidden }: { /** Slugs of games the home page doesn't show. */ hidden: string[] }) {
  const clips = CLIPS.filter((c) => !hidden.includes(c.slug));
  // The key starts over when the clips change: the videos are wired up once.
  return <Clips key={clips.map((c) => c.slug).join()} clips={clips} />;
}

function Clips({ clips }: { clips: typeof CLIPS }) {
  const box = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const el = box.current;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!el || saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const videos = [...el.querySelectorAll("video")];
    let at = 0;
    let seen = false;
    let moving = false;

    const start = async (i: number) => {
      const v = videos[i];
      v.muted = true; // browsers only start a video by themselves when it is silent
      await v.play();
      videos[(i + 1) % videos.length].preload = "auto";
    };
    // Near the end of a clip the next one starts, and takes over once it really plays. Until then the last frame stays.
    const onTime = async (e: Event) => {
      const v = e.currentTarget as HTMLVideoElement;
      if (moving || v !== videos[at] || !(v.duration - v.currentTime < FADE + 0.1)) return;
      moving = true;
      const next = (at + 1) % videos.length;
      try {
        if (next !== at) videos[next].currentTime = 0;
        await start(next);
        at = next;
        setNow(next);
        if (!seen) videos.forEach((x) => x.pause());
      } catch {
        // Scrolled away just now, or the file did not arrive: this clip plays again instead.
        if (seen) {
          v.currentTime = 0;
          start(at).catch(() => {});
        }
      }
      moving = false;
    };
    for (const v of videos) {
      v.addEventListener("timeupdate", onTime);
      v.addEventListener("ended", onTime);
    }
    const watch = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) start(at).catch(() => {}); // refused (low power mode): the still stays
      else videos.forEach((v) => v.pause());
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
      for (const v of videos) {
        v.removeEventListener("timeupdate", onTime);
        v.removeEventListener("ended", onTime);
        v.pause();
      }
    };
  }, []);

  const game = clips[now];
  if (!game) return null;
  return (
    <>
      <div ref={box} aria-hidden className="absolute inset-0 -z-10">
        {clips.map((c, i) => (
          <video
            key={c.slug}
            muted
            playsInline
            disablePictureInPicture
            preload="none"
            tabIndex={-1}
            poster={i === 0 ? file(c, "webp") : undefined}
            className={`absolute inset-x-0 bottom-0 h-[290px] w-full object-cover transition-opacity duration-700 md:h-full ${i === now ? "opacity-100" : "opacity-0"}`}
            style={{ objectPosition: `${c.focus[0]}% ${c.focus[1]}%` }}
          >
            <source src={file(c, "webm")} type='video/webm; codecs="av01.0.08M.08"' />
            <source src={file(c, "mp4")} type="video/mp4" />
          </video>
        ))}
        <div className="home-hero-shade absolute inset-0" />
      </div>
      <Link
        href={playPath(game.slug)}
        aria-label={`Play ${game.title}`}
        className="home-hero-game home-press absolute right-4 bottom-4 z-10 inline-flex items-center gap-2 rounded-full py-1.5 pr-3.5 pl-2 text-[13px] font-semibold sm:right-8 md:bottom-6 md:text-[15px] lg:right-[60px]"
      >
        <span className="home-hero-play grid h-5 w-5 place-items-center rounded-full bg-white text-[#0B0B0F] md:h-6 md:w-6">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M8 5.5v13l10.5-6.5z" />
          </svg>
        </span>
        <span key={game.slug} className="home-swap">
          {game.title}
        </span>
      </Link>
    </>
  );
}
