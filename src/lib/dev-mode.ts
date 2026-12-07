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
