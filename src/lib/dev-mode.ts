"use client";

/**
 * Developer mode: a per-browser switch (set on /developer) that unlocks every level in every game.
 * It only changes what this browser can open; saved stars and times are untouched.
 */
const KEY = "oolo.dev.unlockAll";

export function loadUnlockAll(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function saveUnlockAll(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}

/**
 * Developer recording frame: when set, game pages show in a frame of this shape (9:16 or 16:9), centred on black
 * and as large as the window allows. "off" shows them normally.
 */
export type FrameRatio = "off" | "9x16" | "16x9";
const FRAME_KEY = "oolo.dev.frameRatio";

export function loadFrameRatio(): FrameRatio {
  try {
    const v = localStorage.getItem(FRAME_KEY);
    return v === "9x16" || v === "16x9" ? v : "off";
  } catch {
    return "off";
  }
}

export function saveFrameRatio(r: FrameRatio) {
  try {
    if (r === "off") localStorage.removeItem(FRAME_KEY);
    else localStorage.setItem(FRAME_KEY, r);
  } catch {
    /* storage unavailable */
  }
}
