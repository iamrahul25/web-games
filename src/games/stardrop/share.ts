"use client";

import { gamePath } from "@/games/links";
import { writeSave } from "@/lib/player/save-owner";
import { TIERS } from "./physics";
import { spriteUrl } from "./sprites";

export const SCORES_KEY = "oolo.stardrop.scores.v1";
/** Old Zen-mode best, folded into the score list once. */
const OLD_BEST_KEY = "oolo.stardrop.zen.best";
export const TOP_N = 5;

export interface ScoreEntry {
  score: number;
  /** Biggest veggie tier made in that run. */
  highest: number;
  /** Date.now() when the run ended; also identifies the run. */
  at: number;
}

export function loadScores(): ScoreEntry[] {
  try {
    const raw = localStorage.getItem(SCORES_KEY);
    if (raw) {
      const list = JSON.parse(raw) as ScoreEntry[];
      if (Array.isArray(list)) return list.filter((e) => typeof e?.score === "number").slice(0, TOP_N);
    }
    const old = Number(localStorage.getItem(OLD_BEST_KEY) ?? 0) || 0;
    return old > 0 ? [{ score: old, highest: 0, at: 0 }] : [];
  } catch {
    return [];
  }
}

/** Adds a finished run and returns the new top list (best first). */
export function saveScore(entry: ScoreEntry): ScoreEntry[] {
  const list = [...loadScores(), entry].sort((a, b) => b.score - a.score || a.at - b.at).slice(0, TOP_N);
  writeSave(SCORES_KEY, JSON.stringify(list));
  return list;
}

export const gameUrl = () => `${window.location.origin}${gamePath("stardrop")}`;

const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });

function round(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * A 1080x1350 score card: the jar as it ended, the score, the best ever, the biggest veggie
 * grown and the link to play.
 */
export async function makeScoreCard(jar: HTMLCanvasElement | null, score: number, best: number, highest: number): Promise<Blob | null> {
  const W = 1080;
  const H = 1350;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const font = (w: number, px: number) => `${w} ${px}px ui-rounded, "SF Pro Rounded", "Nunito", system-ui, sans-serif`;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#fff4e2");
  bg.addColorStop(1, "#ffd9b8");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = "center";
  ctx.fillStyle = "#f2652e";
  ctx.font = font(800, 64);
  ctx.fillText("Veggie Drop", W / 2, 110);

  // the jar snapshot, framed
  const boxX = 90;
  const boxY = 150;
  const boxW = W - 180;
  const boxH = 760;
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  round(ctx, boxX, boxY, boxW, boxH, 44);
  ctx.fill();
  if (jar && jar.width > 0 && jar.height > 0) {
    const s = Math.min((boxW - 40) / jar.width, (boxH - 40) / jar.height);
    const w = jar.width * s;
    const h = jar.height * s;
    ctx.drawImage(jar, boxX + (boxW - w) / 2, boxY + (boxH - h) / 2, w, h);
  }

  ctx.fillStyle = "#8a5a3c";
  ctx.font = font(700, 40);
  ctx.fillText("MY SCORE", W / 2, 990);
  ctx.fillStyle = "#3b2416";
  ctx.font = font(900, 130);
  ctx.fillText(String(score), W / 2, 1110);

  // best veggie + best score row
  const rowY = 1145;
  ctx.font = font(700, 38);
  ctx.fillStyle = "#8a5a3c";
  try {
    const im = await loadImg(spriteUrl(highest));
    const size = 70;
    const label = `Grew a ${TIERS[highest].name}`;
    const tw = ctx.measureText(label).width;
    const x0 = W / 2 - (size + 16 + tw) / 2;
    ctx.drawImage(im, x0, rowY - 10, size, size * (im.height / im.width || 1));
    ctx.textAlign = "left";
    ctx.fillText(label, x0 + size + 16, rowY + 38);
    ctx.textAlign = "center";
  } catch {
    ctx.fillText(`Grew a ${TIERS[highest].name}`, W / 2, rowY + 38);
  }
  ctx.fillText(score >= best ? "New best score!" : `Best ${best}`, W / 2, rowY + 95);

  ctx.fillStyle = "#f2652e";
  ctx.font = font(800, 36);
  ctx.fillText(gameUrl().replace(/^https?:\/\//, ""), W / 2, H - 30);

  return new Promise((res) => c.toBlob(res, "image/png"));
}

/**
 * Shares the score card and link through the system share sheet. Where files can't be shared,
 * downloads the image and copies the text and link instead.
 */
export async function shareScore(card: Blob | null, score: number): Promise<"shared" | "saved" | "cancelled"> {
  const url = gameUrl();
  const text = `I scored ${score} in Veggie Drop! Can you fill the jar better?`;
  const file = card ? new File([card], "veggie-drop-score.png", { type: "image/png" }) : null;
  try {
    if (file && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: "Veggie Drop", text: `${text} ${url}` });
      return "shared";
    }
    if (!file && navigator.share) {
      await navigator.share({ title: "Veggie Drop", text, url });
      return "shared";
    }
  } catch (e) {
    if ((e as Error)?.name === "AbortError") return "cancelled";
  }
  if (file) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
  } catch {
    /* clipboard blocked */
  }
  return "saved";
}
