"use client";

// Talks to the backend's /api/admin routes. The login cookie (oolo_session) rides along with credentials: "include".
import { useCallback, useEffect, useRef, useState } from "react";

export const API = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API) throw new ApiError(0, "NEXT_PUBLIC_API_URL is not set");
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, { credentials: "include", ...init });
  } catch {
    throw new ApiError(0, `Can't reach the analytics server at ${API}`);
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, body?.error ?? `Request failed (${res.status})`);
  return body as T;
}

/**
 * Loads one admin endpoint and keeps it fresh. `refreshMs` polls while the tab is visible; `stamp` changes force
 * a reload (the top bar's refresh button).
 */
export function useAdmin<T>(path: string | null, { refreshMs, stamp }: { refreshMs?: number; stamp?: number } = {}) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState(Boolean(path));
  // When the data arrived: the "now" for anything time-relative, so rendering stays pure.
  const [fetchedAt, setFetchedAt] = useState(0);
  const current = useRef(path);

  const load = useCallback(async () => {
    if (!path) return;
    current.current = path;
    setLoading(true);
    try {
      const body = await api<T>(`/api/admin${path}`);
      if (current.current === path) {
        setData(body);
        setFetchedAt(Date.now());
        setError(null);
      }
    } catch (e) {
      if (current.current === path) setError(e instanceof ApiError ? e : new ApiError(0, String(e)));
    } finally {
      if (current.current === path) setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetching on mount and when the path changes
    load();
  }, [load, stamp]);

  useEffect(() => {
    if (!refreshMs) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, refreshMs);
    return () => clearInterval(id);
  }, [load, refreshMs]);

  return { data, error, loading, fetchedAt, reload: load };
}

// ---- Shapes the endpoints return -------------------------------------------------------------------------------

export interface Kpis {
  players: number;
  newPlayers: number;
  returningPlayers: number;
  signInRate: number | null;
  minutesPerPlayer: number | null;
  sessionsPerPlayer: number | null;
  opens: number;
  attempts: number;
  firstClears: number;
  clearRate: number | null;
  quitRate: number | null;
}

export interface Overview {
  range: { days: number; from: string; to: string; previous: { from: string; to: string } | null };
  kpis: Kpis;
  previous: Kpis | null;
  stickiness: { dau: number; wau: number; mau: number; dauOverMau: number | null };
  trend: {
    day: string;
    players: number;
    newPlayers: number;
    returningPlayers: number;
    activeMinutes: number;
    sessions: number;
    attempts: number;
    firstClears: number;
  }[];
  playTimes: { tz: string; from: string; cells: { dow: number; hour: number; n: number }[] };
  retention: {
    curve: { day: number; rate: number | null; cohort: number }[];
    cohorts: { day: string; size: number; rates: (number | null)[] }[];
  };
}

export interface GameRow {
  game: string;
  endless: boolean;
  players: number;
  newPlayers: number;
  opens: number;
  openers: number;
  attempts: number;
  wins: number;
  firstClears: number;
  fails: number;
  restarts: number;
  quits: number;
  runs: number;
  hintAttempts: number;
  activeMs: number;
  clearRate: number | null;
  quitRate: number | null;
  hintRate: number | null;
  minutesPerPlayer: number | null;
  clearsPerPlayer: number | null;
  medianLevelsCleared: number | null;
  returnRate: number | null;
  liking: number | null;
  daily: number[];
}

export interface Spread {
  p25: number;
  p50: number;
  p75: number;
}

export interface LevelRow {
  level: number;
  players: number;
  clearers: number;
  attempts: number;
  wins: number;
  firstClears: number;
  fails: number;
  restarts: number;
  quits: number;
  hintAttempts: number;
  activeMs: number;
  stars1: number;
  stars2: number;
  stars3: number;
  ms: Spread | null;
  moves: Spread | null;
  clearRate: number | null;
  quitRate: number | null;
  hintRate: number | null;
  avgRetries: number | null;
}

export interface Histogram {
  n: number;
  buckets: { lo: number; hi: number; n: number }[];
}

export interface GameDetail {
  range: { days: number; from: string; to: string; levelsFrom: string };
  summary: GameRow;
  trend: { day: string; players: number; opens: number; attempts: number; firstClears: number; activeMinutes: number }[];
  levels: LevelRow[];
  reasons: { outcome: "fail" | "quit" | "restart"; reason: string; n: number }[];
  scores: { runs: number; best: number; p25: number; p50: number; p75: number; p90: number } | null;
  scoreHistogram: Histogram | null;
}

export interface PlayerRow {
  /** The account id, or the browser id of a guest. */
  id: string;
  user: { name: string; email: string; picture: string } | null;
  days: number;
  activeMinutes: number;
  sessions: number;
  games: number;
  lastAt: string;
  firstDay: string | null;
  firstClears: number;
  attempts: number;
  quits: number;
  stars: number;
}

export interface Players {
  range: { days: number; from: string; to: string };
  totals: { players: number; newPlayers: number; signedIn: number; accounts: number; newAccounts: number };
  /** Synced results that look made up, and players hidden from the leaderboards. */
  suspects?: { profileId: string; name: string; points: number; hidden: boolean; at: number | null; why: string[] }[];
  /** The site their profile pages are on; empty for this one. */
  profileSite?: string;
  players: PlayerRow[];
}

export interface Attempt {
  at: string;
  game: string;
  level: number;
  outcome: "win" | "fail" | "restart" | "quit" | "end";
  reason?: string;
  ms?: number;
  activeMs?: number;
  moves?: number;
  stars?: number;
  hints?: number;
  score?: number;
  replay?: boolean;
}

export interface PlayerDetail {
  /** The account id, or the browser id of a guest. */
  id: string;
  /** Ids of the browsers this player used (last 90 days). */
  browsers: string[];
  user: { name: string; email: string; picture: string; createdAt: string; lastLoginAt: string } | null;
  /** Opens the full profile at /player/<profileId>: an account's synced profile, or a guest's browser id. Null for accounts that never synced. */
  profileId: string | null;
  /** The site that page is on; empty or missing for this one. */
  profileSite?: string;
  days: { day: string; activeMinutes: number; sessions: number; games: string[]; isNew: boolean }[];
  games: {
    game: string;
    attempts: number;
    wins: number;
    fails: number;
    quits: number;
    activeMinutes: number;
    levelsCleared: number;
    maxLevel: number;
    bestScore: number | null;
    lastAt: string;
  }[];
  recent: Attempt[];
}

export interface Live {
  at: string;
  activePlayers: number;
  activePlayers30: number;
  playersToday: number;
  perMinute: { at: string; n: number }[];
  games: { game: string; total: number; win?: number; fail?: number; restart?: number; quit?: number; end?: number }[];
  /** `email` is null for guests and deleted accounts. */
  feed: (Attempt & { anonId: string; signedIn: boolean; email: string | null })[];
}

export interface Health {
  storage: {
    limitBytes: number;
    dataSize: number;
    storageSize: number;
    indexSize: number;
    collections: { name: string; count: number; size: number; storageSize: number; indexSize: number }[];
  };
  attemptsPerDay: { day: string; n: number; players: number }[];
  attemptsPerHour: { at: string; n: number }[];
  rollup: { day: string; at: string } | null;
  settings: { attemptsKeptDays: number; activityKeptDays: number };
}
