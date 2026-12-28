"use client";

// The take being edited: the video with the texts on top of it, as the finished video will show them, and the timeline
// under it to choose which part to use.
import { type KeyboardEvent, type PointerEvent, type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { type Take, takeUrl } from "./api";
import { CAPTION_CSS, type Extras, OUTROS, type Piece, type Spot, pieceHtml, pieces } from "./captions";

export interface Clip {
  from: number;
  to: number;
}
const MIN = 3;
const WIDTH = 270;

const secs = (n: number) => `${n.toFixed(1)} s`;

/** Stops the video where this text shows, to look at it while it changes. */
export interface PlayerHandle {
  show: (piece: Piece) => void;
}
const EDIT_CSS = `
.sv-edit .sv-box { pointer-events: auto; cursor: grab; touch-action: none; }
.sv-edit .sv-box:hover, .sv-edit.sv-moving .sv-box, .sv-edit:focus-visible .sv-box { outline: 2px dashed rgba(255,255,255,.95); outline-offset: 5px; box-shadow: 0 0 0 9px rgba(0,0,0,.28); border-radius: 10px; }
.sv-edit.sv-moving .sv-box { cursor: grabbing; }
.sv-edit:focus { outline: none; }
`;
const NAMES: Record<Piece, string> = { hook: "Hook", name: "Game name", cta: "Play free" };

/** Put a new key on it for another take. */
export function Player({ take, clip, setClip, extras, moveTo, game, ref }: { take: Take; clip: Clip; setClip: (c: Clip) => void; extras: Extras; moveTo: (piece: Piece, to: Partial<Spot>) => void; game: { title: string; sub: string; icon: string }; ref: Ref<PlayerHandle> }) {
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
  useImperativeHandle(ref, () => ({
    show(wanted) {
      const p = pieces(extras, clip.to - clip.from).find((x) => x.piece === wanted);
      if (!p || !video.current) return;
      video.current.pause();
      if (piece !== wanted) jump(clip.from + (p.from + p.to) / 2);
    },
  }));

  // dragging a text: x and y are of its middle, in the 360x640 picture. It stays inside, and sticks to the centre line.
  const grab = useRef<{ x: number; y: number; from: Spot; halfW: number; halfH: number } | null>(null), [moving, setMoving] = useState(false);
  const place = (what: Piece, x: number, y: number, halfW: number, halfH: number) => {
    const inside = (v: number, half: number, full: number) => (half * 2 >= full ? full / 2 : Math.min(full - half, Math.max(half, v)));
    const at = inside(x, halfW, 360);
    moveTo(what, { x: Math.abs(at - 180) < 7 ? 180 : Math.round(at), y: Math.round(inside(y, halfH, 640)) });
  };
  const half = (layer: Element) => {
    // of the words themselves: the hook's box is wider than its lines
    const words = document.createRange(), k = 360 / WIDTH / 2;
    words.selectNodeContents(layer.querySelector(".sv-hook") ?? layer.querySelector(".sv-box")!);
    const r = words.getBoundingClientRect();
    return { halfW: r.width * k, halfH: r.height * k };
  };
  const pickUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!piece || e.button) return;
    e.preventDefault();
    video.current?.pause();
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { x: e.clientX, y: e.clientY, from: extras.spots[piece], ...half(e.currentTarget) };
    setMoving(true);
  };
  const drag = (e: PointerEvent) => {
    const g = grab.current, k = 360 / WIDTH;
    if (g && piece) place(piece, g.from.x + (e.clientX - g.x) * k, g.from.y + (e.clientY - g.y) * k, g.halfW, g.halfH);
  };
  const drop = () => {
    grab.current = null;
    setMoving(false);
  };
  const nudge = (e: KeyboardEvent<HTMLDivElement>) => {
    const by = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (!by || !piece) return;
    e.preventDefault();
    video.current?.pause();
    const { x, y } = extras.spots[piece], h = half(e.currentTarget);
    place(piece, x + by[0], y + by[1], h.halfW, h.halfH);
  };
  const outro = OUTROS[extras.outro].to - OUTROS[extras.outro].from;

  return (
    <div className="flex flex-col items-center gap-2.5">
      <style>{CAPTION_CSS + EDIT_CSS}</style>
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
        <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="absolute inset-0">
          <span className="absolute bottom-2 left-2 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden>{playing ? <path d="M6 4h4v16H6zm8 0h4v16h-4z" /> : <path d="M7 4v16l13-8z" />}</svg>
          </span>
        </button>
        {moving && piece && extras.spots[piece].x === 180 && <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-white/80" />}
        {piece && (
          <div
            className={`sv sv-edit ${moving ? "sv-moving" : ""}`}
            style={{ transform: `scale(${WIDTH / 360})`, transformOrigin: "0 0" }}
            role="group"
            tabIndex={0}
            aria-label={`${NAMES[piece]}: drag it, or move it with the arrow keys`}
            onPointerDown={pickUp}
            onPointerMove={drag}
            onPointerUp={drop}
            onPointerCancel={drop}
            onKeyDown={nudge}
            dangerouslySetInnerHTML={{ __html: pieceHtml(piece, extras, game) }}
          />
        )}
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
