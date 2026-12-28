"use client";

// The take being edited: the video with the texts on top of it, as the finished video will show them, and the timeline
// under it to choose which part to use.
import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { type Take, takeUrl } from "./api";
import { CAPTION_CSS, type Extras, OUTROS, type Piece, pieceHtml, pieces } from "./captions";

export interface Clip {
  from: number;
  to: number;
}
const MIN = 3;
const WIDTH = 270;

const secs = (n: number) => `${n.toFixed(1)} s`;

/** Put a new key on it for another take. */
export function Player({ take, clip, setClip, extras, game }: { take: Take; clip: Clip; setClip: (c: Clip) => void; extras: Extras; game: { title: string; sub: string; icon: string } }) {
  const video = useRef<HTMLVideoElement>(null), head = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false), [muted, setMuted] = useState(true), [piece, setPiece] = useState<Piece | null>(null);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let raf = 0;
    const shown = pieces(extras, clip.to - clip.from);
    const look = () => {
      if (!v.paused && (v.currentTime >= clip.to - 0.02 || v.currentTime < clip.from - 0.1)) v.currentTime = clip.from;
      const t = v.currentTime - clip.from;
      setPiece(shown.find((p) => t >= p.from - 0.05 && t < p.to)?.piece ?? null);
      if (head.current) head.current.style.left = `${(v.currentTime / take.duration) * 100}%`;
      raf = requestAnimationFrame(look);
    };
    raf = requestAnimationFrame(look);
    return () => cancelAnimationFrame(raf);
  }, [clip, extras, take.duration]);

  const jump = (t: number) => {
    if (video.current) video.current.currentTime = Math.min(take.duration - 0.05, Math.max(0, t));
  };
  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };
  const outro = OUTROS[extras.outro].to - OUTROS[extras.outro].from;

  return (
    <div className="flex flex-col items-center gap-2.5">
      <style>{CAPTION_CSS}</style>
      <div className="relative overflow-hidden rounded-xl bg-black" style={{ width: WIDTH, height: (WIDTH * 16) / 9 }}>
        <video
          ref={video}
          src={takeUrl(take.id, "video.mp4")}
          poster={takeUrl(take.id, "poster.jpg")}
          muted={muted}
          autoPlay
          playsInline
          preload="auto"
          onLoadedMetadata={() => jump(clip.from)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => { jump(clip.from); video.current?.play().catch(() => {}); }}
          className="h-full w-full"
        />
        {piece && <div className="sv" style={{ transform: `scale(${WIDTH / 360})`, transformOrigin: "0 0" }} dangerouslySetInnerHTML={{ __html: pieceHtml(piece, extras, game) }} />}
        <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="absolute inset-0 grid place-items-center">
          {!playing && (
            <span className="grid h-12 w-12 place-items-center rounded-full bg-black/60 text-white">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M7 4v16l13-8z" /></svg>
            </span>
          )}
        </button>
        <button type="button" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Turn the sound on" : "Turn the sound off"} className="absolute right-2 bottom-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
            {muted ? <path d="m16 9 6 6m0-6-6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />}
          </svg>
        </button>
      </div>
      <Timeline take={take} clip={clip} setClip={setClip} jump={jump} head={head} />
      <p className="text-xs text-(--d-sub)">
        {secs(clip.to - clip.from)} of play{outro > 0 && ` + ${secs(outro)} outro`} = <b className="text-(--d-ink)">{secs(clip.to - clip.from + outro)}</b>
      </p>
    </div>
  );
}

type Grab = "from" | "to" | "all";

function Timeline({ take, clip, setClip, jump, head }: { take: Take; clip: Clip; setClip: (c: Clip) => void; jump: (t: number) => void; head: React.RefObject<HTMLDivElement | null> }) {
  const bar = useRef<HTMLDivElement>(null), grab = useRef<{ what: Grab; x: number; clip: Clip } | null>(null);
  const D = take.duration, pc = (t: number) => `${(t / D) * 100}%`, r = (n: number) => Math.round(n * 10) / 10;

  const move = (what: Grab, by: number, was: Clip) => {
    let { from, to } = was;
    if (what === "from") from = Math.min(to - MIN, Math.max(0, from + by));
    else if (what === "to") to = Math.max(from + MIN, Math.min(D, to + by));
    else {
      const d = Math.min(D - to, Math.max(-from, by));
      from += d;
      to += d;
    }
    const next = { from: Math.max(0, r(from)), to: Math.min(D, r(to)) };
    setClip(next);
    jump(what === "to" ? next.to - 1 : next.from);
  };
  const down = (what: Grab, e: PointerEvent) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { what, x: e.clientX, clip };
  };
  const drag = (e: PointerEvent) => {
    const g = grab.current, w = bar.current?.clientWidth;
    if (g && w && e.clientX !== g.x) move(g.what, ((e.clientX - g.x) / w) * D, g.clip);
  };
  const key = (what: Grab, e: KeyboardEvent) => {
    const by = { ArrowLeft: -0.1, ArrowRight: 0.1 }[e.key];
    if (!by) return;
    e.preventDefault();
    move(what, by, clip);
  };
  const handle = (what: "from" | "to") => (
    <div
      role="slider"
      tabIndex={0}
      aria-label={what === "from" ? "Start of the clip" : "End of the clip"}
      aria-valuemin={0}
      aria-valuemax={D}
      aria-valuenow={clip[what]}
      aria-valuetext={secs(clip[what])}
      onPointerDown={(e) => down(what, e)}
      onKeyDown={(e) => key(what, e)}
      className={`absolute inset-y-0 z-10 w-3 cursor-ew-resize touch-none bg-(--d-accent) ${what === "from" ? "left-0 rounded-l-md" : "right-0 rounded-r-md"}`}
    >
      <span className="absolute inset-x-1 inset-y-2 rounded-full bg-white/80" />
    </div>
  );
  return (
    <div className="w-full max-w-[460px] select-none" onPointerMove={drag} onPointerUp={() => (grab.current = null)} onPointerCancel={() => (grab.current = null)}>
      <div ref={bar} className="relative h-9 rounded-md bg-(--d-hover) ring-1 ring-(--d-line)" onPointerDown={(e) => jump(((e.clientX - e.currentTarget.getBoundingClientRect().left) / e.currentTarget.clientWidth) * D)}>
        <div className="absolute inset-y-0 cursor-grab touch-none rounded-md bg-(--d-accent-wash) ring-1 ring-(--d-accent)" style={{ left: pc(clip.from), width: pc(clip.to - clip.from) }} onPointerDown={(e) => down("all", e)}>
          {handle("from")}
          {handle("to")}
        </div>
        {take.marks.filter((m) => m.weight >= 1).map((m, i) => (
          <span key={i} title={`${m.label}, ${secs(m.t)}`} className="absolute bottom-1 w-1 -translate-x-1/2 rounded-full" style={{ left: pc(m.t), height: `${Math.min(6, m.weight) * 4 + 4}px`, background: m.weight >= 5 ? "var(--c-2)" : "var(--c-4)" }} />
        ))}
        <div ref={head} className="pointer-events-none absolute -inset-y-0.5 z-20 w-0.5 -translate-x-1/2 rounded-full bg-(--d-ink)" />
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-(--d-faint)">
        <span>0 s</span>
        <span>Drag the blue part or its ends. Bars are the highlights.</span>
        <span>{secs(D)}</span>
      </div>
    </div>
  );
}
