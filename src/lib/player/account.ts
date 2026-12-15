"use client";

/**
 * Signing in with Google and keeping the profile synced with the account.
 *
 * - Signed out: the profile lives in this browser only (src/lib/player/profile.ts).
 * - Signing in: this browser's profile is merged into the account, and the combined profile comes back and is put
 *   into the games' own saves, so a new device continues where the player left off.
 * - Signed in: every change is sent a few seconds later (and when the page closes).
 * - Another account signs in on the same browser: it starts from its own data, not the previous player's.
 */
import { anonId } from "@/lib/telemetry";
import { adoptAccountProfile, forUpload, getProfile, resetForAccount, subscribeProfile, type Profile } from "./profile";

const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
const SYNC_DELAY = 4000;

export interface User {
  id: string;
  name: string;
  email: string;
  picture: string;
}

export type AccountState =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "signed-out"; error?: string }
  | { status: "signed-in"; user: User; syncing: boolean; syncedAt: number; error?: string };

let state: AccountState = { status: "loading" };
const listeners = new Set<() => void>();
let started = false;
let applying = false;
let lastSent = "";
let timer: ReturnType<typeof setTimeout> | null = null;

function set(next: AccountState) {
  state = next;
  for (const fn of listeners) fn();
}

export const getAccount = () => state;
export function subscribeAccount(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, { credentials: "include", ...init });
  } catch {
    throw Object.assign(new Error("Can't reach the server right now. Check your connection and try again."), { status: 0 });
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body?.error ?? `Request failed (${res.status})`), { status: res.status });
  return body as T;
}

/** Sends this browser's profile, takes back the account's combined one. */
async function sync(user: User) {
  const payload = JSON.stringify({ profile: forUpload(getProfile()) });
  if (payload === lastSent && state.status === "signed-in" && state.syncedAt) return;
  if (state.status === "signed-in") set({ ...state, syncing: true });
  try {
    const { profile } = await call<{ profile: Omit<Profile, "owner"> }>("/api/me/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: payload,
    });
    applying = true;
    adoptAccountProfile(profile, user.id);
    applying = false;
    lastSent = JSON.stringify({ profile: forUpload(getProfile()) });
    set({ status: "signed-in", user, syncing: false, syncedAt: Date.now() });
  } catch (e) {
    applying = false;
    if ((e as { status?: number }).status === 401) return set({ status: "signed-out" });
    set({ status: "signed-in", user, syncing: false, syncedAt: state.status === "signed-in" ? state.syncedAt : 0, error: "Couldn't sync. We'll try again." });
  }
}

/** First sync after sign-in (or on page load while signed in). */
async function connect(user: User) {
  const owner = getProfile().owner;
  // This browser's play belongs to someone else's account: don't hand it to this one.
  if (owner && owner !== user.id) resetForAccount(user.id);
  set({ status: "signed-in", user, syncing: true, syncedAt: 0 });
  await sync(user);
}

function scheduleSync() {
  if (applying || state.status !== "signed-in") return;
  const user = state.user;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    sync(user);
  }, SYNC_DELAY);
}

/** Sends a waiting change straight away while the page closes. */
function flushOnLeave() {
  if (!timer || state.status !== "signed-in") return;
  clearTimeout(timer);
  timer = null;
  const body = JSON.stringify({ profile: forUpload(getProfile()) });
  if (body.length > 60_000) return; // keepalive requests are capped at 64 kB; the next visit syncs it instead
  fetch(`${API}/api/me/profile`, { method: "PUT", body, keepalive: true, credentials: "include", headers: { "Content-Type": "application/json" } }).catch(() => {});
}

/** Starts once per page load: finds out who is signed in and syncs. */
export function startAccount() {
  if (started || typeof window === "undefined") return;
  started = true;
  if (!API) return set({ status: "unavailable" });
  subscribeProfile(scheduleSync);
  addEventListener("pagehide", flushOnLeave);
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flushOnLeave());
  checkAccount();
}

/** Asks the server who is signed in. Also the "Try again" after it couldn't be reached. */
export async function checkAccount() {
  if (!API) return;
  try {
    const { user } = await call<{ user: User }>("/api/auth/me");
    await connect(user);
  } catch (e) {
    set((e as { status?: number }).status === 401 ? { status: "signed-out" } : { status: "unavailable" });
  }
}

/** The Google button's credential: signs in, then merges this browser's progress into the account. */
export async function signInWithGoogle(credential: string) {
  try {
    const { user } = await call<{ user: User }>("/api/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential, anonId: anonId() }),
    });
    await connect(user);
  } catch (e) {
    set({ status: "signed-out", error: (e as Error).message || "Sign-in failed" });
  }
}

/** Signs out. This browser keeps its progress. */
export async function signOut() {
  flushOnLeave();
  await call("/api/auth/logout", { method: "POST" }).catch(() => {});
  lastSent = "";
  set({ status: "signed-out" });
}

// ---- Leaderboards -----------------------------------------------------------------------------------------------

/** The boards that exist for all games together and for each game. */
export type Period = "today" | "week" | "month" | "all" | "streak";
/** "game" is one game's all-time board: the name older pages use for it. */
export type BoardId = Period | "game";
export interface BoardRow {
  /** The player's profile id: their page is /player/<id>. */
  id: string;
  rank: number;
  name: string;
  /** Points, days in a row, or a game's sort value (stars then levels, or its best score). */
  value: number;
  /** Levels and stars in the board's period; this week's on the streak boards. */
  clears: number;
  stars: number;
  streak: number;
  bestStreak: number;
  /** The game the player has the most stars in. */
  best: string | null;
  you: boolean;
}
export interface Board {
  board: BoardId;
  game?: string;
  total: number;
  rows: BoardRow[];
  you: BoardRow | null;
  /** The player to overtake. */
  next: { name: string; value: number } | null;
  /** Where the signed-in player stands in each period (null: not on that board). */
  ranks: Partial<Record<Period, { rank: number; value: number; stars?: number } | null>>;
}
/** Every game's top three on one board, keyed by slug. Games nobody is on yet are left out. */
export interface Overview {
  board: Period;
  games: Record<string, { total: number; top: MiniRow[]; you: { rank: number; value: number; stars?: number } | null }>;
}
export interface MiniRow {
  id: string;
  rank: number;
  name: string;
  value: number;
  stars?: number;
  you: boolean;
}

export function fetchBoard(board: BoardId, game?: string): Promise<Board> {
  if (!API) return Promise.reject(new Error("Leaderboards are not available here yet."));
  const q = new URLSearchParams({ board, limit: "100", ...(game ? { game } : {}) });
  return call<Board>(`/api/leaderboard?${q}`);
}

export function fetchOverview(board: Period): Promise<Overview> {
  if (!API) return Promise.reject(new Error("Leaderboards are not available here yet."));
  return call<Overview>(`/api/leaderboard/overview?board=${board}`);
}

// ---- Other players' profiles ------------------------------------------------------------------------------------

export interface PlayerRank {
  rank: number;
  value: number;
}
export interface PlayerPage {
  player: {
    id: string;
    /** First name and last initial, as on the leaderboard. */
    name: string;
    /** This is the signed-in player's own profile. */
    you: boolean;
    /** Only for admins. */
    admin?: {
      name: string;
      email: string;
      picture: string;
      anonIds: string[];
      hidden: boolean;
      createdAt: string | null;
      lastLoginAt: string | null;
      syncedAt: string;
    };
  };
  /** The player's synced profile; per-device counters come added up under one key. */
  profile: Omit<Profile, "owner">;
  ranks: { week: PlayerRank | null; all: PlayerRank | null };
}

export function fetchPlayer(id: string): Promise<PlayerPage> {
  if (!API) return Promise.reject(new Error("Player profiles are not available here yet."));
  return call<PlayerPage>(`/api/players/${encodeURIComponent(id)}`);
}
