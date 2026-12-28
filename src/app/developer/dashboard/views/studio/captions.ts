/**
 * The words on a video: the hook, the name tag and "Play free". One place for how they look and when they show, used by the
 * Studio's preview (as HTML over the take) and by the export (demo/studio/export.mjs takes a picture of each with Chrome).
 * Sizes are for a 360x640 picture, a third of the finished 1080x1920.
 */
import type { Place } from "./games";

/** Everything on top of the play is optional: with hookOn, name and cta off, the video has no words at all. */
export interface Extras {
  hookOn: boolean;
  hook: string;
  name: boolean;
  /** Where each text is and how big. */
  spots: Record<Piece, Spot>;
  cta: boolean;
  outro: Outro;
}
export type Outro = "full" | "short" | "none";

export const HOOK_MAX = 60;
export const CTA = "Play free at oolo.live";
/** What each outro takes from demo/end-outro/oolo-outro.mp4, in seconds: all of it, or only the oolo.live card. */
export const OUTROS: Record<Outro, { label: string; from: number; to: number }> = {
  short: { label: "Short", from: 2.5, to: 5.5 },
  full: { label: "Full", from: 0, to: 6 },
  none: { label: "None", from: 0, to: 0 },
};

export type Piece = "hook" | "name" | "cta";
export const PIECES: Piece[] = ["hook", "name", "cta"];

/** The middle of a text in the 360x640 picture, and its size: 1 is the normal one. */
export interface Spot {
  x: number;
  y: number;
  size: number;
}
export const SIZE_MIN = 0.5;
/** As big as still fits across the picture. */
export const SIZE_MAX: Record<Piece, number> = { hook: 1.8, name: 1.5, cta: 1.35 };

/** Where the texts start out: clear of what TikTok, Reels and Shorts draw over a video, the bar on top and the text at the bottom. */
export function firstSpots(tag: Place): Record<Piece, Spot> {
  const name = { top: 104, middle: 322, low: 472 }[tag];
  // "Play free" comes when something was won, and games say so in the middle
  return { hook: { x: 180, y: 130, size: 1 }, name: { x: 180, y: name, size: 1 }, cta: { x: 180, y: tag === "top" ? 104 : 472, size: 1 } };
}

/** Whatever was sent or saved, as a spot inside the picture. */
export function cleanSpot(piece: Piece, s: Partial<Spot> | undefined, first: Spot): Spot {
  const num = (v: unknown, or: number, min: number, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : or);
  return { x: num(s?.x, first.x, 0, 360), y: num(s?.y, first.y, 0, 640), size: num(s?.size, first.size, SIZE_MIN, SIZE_MAX[piece]) };
}
const HOOK_TIME = 2.2;
const CTA_TIME = 2;

/** When each piece shows, in seconds of the clip. The name tag waits for the hook and makes room for the last words. */
export function pieces(e: Extras, length: number): { piece: Piece; from: number; to: number }[] {
  const hook = e.hookOn && !!e.hook.trim(), out: { piece: Piece; from: number; to: number }[] = [];
  if (hook) out.push({ piece: "hook", from: 0, to: Math.min(HOOK_TIME, length) });
  const start = hook ? HOOK_TIME : 0.3, end = e.cta ? length - CTA_TIME : length;
  if (e.name && end - start > 0.8) out.push({ piece: "name", from: start, to: end });
  if (e.cta && length > CTA_TIME) out.push({ piece: "cta", from: length - CTA_TIME, to: length });
  return out;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function pieceHtml(piece: Piece, e: Extras, game: { title: string; sub: string; icon: string }): string {
  const { x, y, size } = e.spots[piece];
  const box = (html: string, style = "") => `<div class="sv-box" style="left:${x}px;top:${y}px;${style}">${html}</div>`;
  if (piece === "hook") {
    const text = e.hook.trim().slice(0, HOOK_MAX);
    // bigger letters make more lines, never a text wider than the picture
    const px = (text.length > 40 ? 30 : text.length > 24 ? 36 : 42) * size;
    return box(`<div class="sv-hook" style="font-size:${px}px;-webkit-text-stroke-width:${7 * Math.min(1.3, size)}px">${esc(text)}</div>`);
  }
  const zoom = `transform:translate(-50%,-50%) scale(${size})`;
  if (piece === "cta") return box(`<div class="sv-cta">${esc(CTA)}</div>`, zoom);
  return box(`<div class="sv-tag"><img src="${esc(game.icon)}" alt="" draggable="false"><div><b>${esc(game.title)}</b><span>${esc(game.sub)}</span></div></div>`, zoom);
}

export const CAPTION_CSS = `
@font-face { font-family: "Studio Fredoka"; src: url("/connect-the-dots/fonts/fredoka-700.woff2") format("woff2"); font-weight: 700; }
@font-face { font-family: "Studio Fredoka"; src: url("/connect-the-dots/fonts/fredoka-600.woff2") format("woff2"); font-weight: 600; }
.sv { position: absolute; left: 0; top: 0; width: 360px; height: 640px; font-family: "Studio Fredoka", system-ui, sans-serif; color: #fff; pointer-events: none; }
.sv * { box-sizing: border-box; margin: 0; }
.sv-box { position: absolute; width: max-content; max-width: 340px; transform: translate(-50%, -50%); }
.sv-hook { max-width: 312px; overflow-wrap: anywhere; text-align: center; text-wrap: balance; font-weight: 700; line-height: 1.06; letter-spacing: .2px; -webkit-text-stroke: 7px #000; paint-order: stroke fill; text-shadow: 0 4px 0 #000, 0 9px 20px rgba(0,0,0,.55); }
.sv-tag, .sv-cta { white-space: nowrap; }
.sv-tag { display: flex; align-items: center; gap: 9px; padding: 7px 17px 7px 8px; border-radius: 999px; background: rgba(11,11,18,.86); box-shadow: 0 0 0 1.5px rgba(255,255,255,.2), 0 8px 22px rgba(0,0,0,.4); }
.sv-tag img { width: 38px; height: 38px; border-radius: 11px; display: block; }
.sv-tag b { display: block; font-size: 21px; font-weight: 700; line-height: 1.05; }
.sv-tag span { display: block; font-size: 12.5px; font-weight: 600; line-height: 1.2; color: #c3cbe8; }
.sv-cta { padding: 11px 22px 12px; border-radius: 999px; background: #ffd84a; color: #17130a; font-size: 23px; font-weight: 700; line-height: 1; box-shadow: 0 5px 0 #b48a00, 0 12px 26px rgba(0,0,0,.45); }
`;
