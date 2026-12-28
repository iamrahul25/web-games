"use client";

/**
 * Signing in with Google and keeping the profile synced with the account.
 *
 * - Signed out: the profile lives in this browser only (src/lib/player/profile.ts).
 * - Signing in: this browser's profile is merged into the account, and the combined profile comes back and is put
 *   into the games' own saves, so a new device continues where the player left off.
 * - Signed in: every change is sent a few seconds later (and when the page closes).
 * - Another account signs in on the same browser: it gets its own saves, and the previous player's are put aside until
 *   they sign in again (src/lib/player/save-owner.ts).
 */
import { anonId, flush } from "@/lib/telemetry";
import { adoptAccountProfile, changesSince, forUpload, getProfile, subscribeProfile, switchAccount, type Profile } from "./profile";
import { pageIsStale, reloadWhenStale } from "./save-owner";

const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
const SYNC_DELAY = 4000;
/** How long signing out waits for the last changes to be sent. */
const SIGN_OUT_WAIT = 3000;

export interface User {
  id: string;
  name: string;
  email: string;
  picture: string;
  /** Set for admins only: shows the way to /developer. The server checks every dashboard request itself. */
  admin?: boolean;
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
/** The account's profile as the server last sent it (JSON): what it surely has. Empty before the first sync. */
let known = "";
let timer: ReturnType<typeof setTimeout> | null = null;

/** The signed-in player's name, kept where the games' own pages can read it: their name fields fill themselves in. */
const NAME_KEY = "oolo.me.v1";
function keepName(next: AccountState) {
  try {
    if (next.status === "signed-in") {
      const value = JSON.stringify({ name: next.user.name });
      if (localStorage.getItem(NAME_KEY) !== value) localStorage.setItem(NAME_KEY, value);
    } else if (next.status === "signed-out") localStorage.removeItem(NAME_KEY);
  } catch {
    /* storage is full or off: the games ask for a name */
  }
}

function set(next: AccountState) {
  state = next;
  keepName(next);
  for (const fn of listeners) fn();
}

export const getAccount = () => state;
export function subscribeAccount(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** A request to our API with the sign-in cookie. Throws an Error with the server's message and `status` (0: not reached). */
export async function call<T>(path: string, init?: RequestInit): Promise<T> {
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

/** What a sync sends. It names the account, so the server can refuse it when another one has signed in since. */
const payloadFor = (user: User) => JSON.stringify({ user: user.id, profile: forUpload(getProfile()) });

/** This page still shows this account, and the saves in this browser are still that account's. */
const isCurrent = (user: User) => state.status === "signed-in" && state.user.id === user.id && !pageIsStale();

/** Sends this browser's profile, takes back the account's combined one. */
async function sync(user: User) {
  if (!isCurrent(user)) return;
  const payload = payloadFor(user);
  if (payload === lastSent && state.status === "signed-in" && state.syncedAt) return;
  if (state.status === "signed-in") set({ ...state, syncing: true });
  try {
    const { profile } = await call<{ profile: Omit<Profile, "owner"> }>("/api/me/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: payload,
    });
    // Signed out, or another account signed in, while the request was on its way.
    if (!isCurrent(user)) return;
    const playedMeanwhile = payloadFor(user) !== payload;
    known = JSON.stringify(profile); // before the profile goes into use here, where play changes it
    applying = true;
    adoptAccountProfile(profile, user.id);
    applying = false;
    // Play from while the request was on its way has not been sent yet: the waiting sync must not skip it.
    lastSent = playedMeanwhile ? "" : payloadFor(user);
    set({ status: "signed-in", user, syncing: false, syncedAt: Date.now() });
  } catch (e) {
    applying = false;
    if (!isCurrent(user)) return;
    const { status } = e as { status?: number };
    if (status === 401) return set({ status: "signed-out" });
    if (status === 409) return findAccount(); // another account signed in, in another tab
    set({ status: "signed-in", user, syncing: false, syncedAt: state.status === "signed-in" ? state.syncedAt : 0, error: "Couldn't sync. We'll try again." });
  }
}

/** First sync after sign-in (or on page load while signed in). */
async function connect(user: User) {
  const owner = getProfile().owner;
  if (pageIsStale() || (owner && owner !== user.id)) {
    // This browser's play belongs to someone else's account: don't hand it to this one. Games on this page (also the
    // hidden ones Next.js keeps alive) still have it in memory, so everything starts again from the new saves.
    switchAccount(user.id);
    set({ status: "loading" });
    location.reload();
    return;
  }
  known = "";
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

/**
 * Sends a waiting change straight away while the page closes. A browser lets such a request carry 64 kB at most, and the
 * profile of someone who played a lot is larger, so only what the account doesn't have yet is sent; the server merges it.
 */
function flushOnLeave() {
  if (!timer || state.status !== "signed-in" || pageIsStale()) return;
  clearTimeout(timer);
  timer = null;
  const body = known ? JSON.stringify({ user: state.user.id, profile: changesSince(JSON.parse(known), getProfile()) }) : payloadFor(state.user);
  if (new Blob([body]).size > 60_000) return; // only when nothing was synced yet on this page: the next visit does it
  fetch(`${API}/api/me/profile`, { method: "PUT", body, keepalive: true, credentials: "include", headers: { "Content-Type": "application/json" } }).catch(() => {});
}

/** Finds out who is signed in and syncs. */
const findAccount = () =>
  call<{ user: User }>("/api/auth/me")
    .then(({ user }) => connect(user))
    .catch((e) => set((e as { status?: number }).status === 401 ? { status: "signed-out" } : { status: "unavailable" }));

/** Starts once per page load. */
export function startAccount() {
  if (started || typeof window === "undefined") return;
  started = true;
  if (!API) return set({ status: "unavailable" });
  reloadWhenStale();
  subscribeProfile(scheduleSync);
  addEventListener("pagehide", flushOnLeave);
  document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flushOnLeave());
  findAccount();
}

/** The Google button's credential: signs in, then merges this browser's progress into the account. */
export async function signInWithGoogle(credential: string) {
  flush(); // what was played so far is not this account's, or is linked to it by the server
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

/** The server no longer knows this sign-in (it ran out, or was ended elsewhere). */
export function sessionEnded() {
  lastSent = "";
  set({ status: "signed-out" });
}

/** Signs out. This browser keeps its progress. */
export async function signOut() {
  if (timer) clearTimeout(timer);
  timer = null;
  // Anything not sent yet goes first: once someone else signs in here, it only comes back with the next sign-in here.
  if (state.status === "signed-in") await Promise.race([sync(state.user), new Promise((done) => setTimeout(done, SIGN_OUT_WAIT))]);
  await call("/api/auth/logout", { method: "POST" }).catch(() => {});
  lastSent = "";
  set({ status: "signed-out" });
}

// ---- Leaderboards -----------------------------------------------------------------------------------------------

/** The points board has one board per period; a game's board and the streak board take the period separately. */
export type Period = "day" | "week" | "month" | "all";
export type BoardId = Period | "streak" | "game";
export interface BoardRow {
  /** The player's profile id: their page is /player/<id>. */
  id: string;
  rank: number;
  name: string;
  value: number;
  clears: number;
  stars: number;
  bestStreak: number;
  you: boolean;
}
export interface Board {
  board: BoardId;
  game?: string;
  total: number;
  rows: BoardRow[];
  you: BoardRow | null;
}

export function fetchBoard(board: BoardId, game?: string, period?: Period): Promise<Board> {
  if (!API) return Promise.reject(new Error("Leaderboards are not available here yet."));
  const q = new URLSearchParams({ board, limit: "100", ...(game ? { game } : {}), ...(period ? { period } : {}) });
  return call<Board>(`/api/leaderboard?${q}`);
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
    /** Only for admins, and only for a guest: `id` is then their browser's id, and the profile is put together from recorded play. */
    guest?: { firstDay: string; lastAt: string; days: number; sessions: number };
    /** Only for admins. */
    admin?: {
      name: string;
      email: string;
      picture: string;
      /** Opens the player in /developer. */
      accountId: string;
      hidden: boolean;
      /** Set when what this player synced looks made up (suspicionText). */
      suspect: { at: number; why: string[] } | null;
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

/** Hides a player from every leaderboard, or shows them again. Admins only. */
export const hidePlayer = (id: string, hidden: boolean) =>
  call<{ hidden: boolean; suspect: { at: number; why: string[] } | null }>(`/api/players/${encodeURIComponent(id)}/hidden`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hidden }),
  });

/** Why the server marked a player's results (backend/src/routes/me.js), in words. */
export const suspicionText = (why: string[]) =>
  why
    .map((w) => (w === "jump" ? "too many new levels at once" : w === "fast" ? "levels cleared faster than anyone plays" : `an impossible score in ${w.slice("score:".length)}`))
    .join(", ");
