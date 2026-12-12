"use client";

import { useMemo, useSyncExternalStore } from "react";
import { getAccount, subscribeAccount, type AccountState } from "./account";
import { getProfile, statsOf, subscribeProfile, type Profile, type Stats } from "./profile";

const LOADING: AccountState = { status: "loading" };

/** This browser's profile; null while rendering on the server. */
export function useProfile(): Profile | null {
  return useSyncExternalStore(subscribeProfile, getProfile, () => null);
}

export function useStats(): { profile: Profile | null; stats: Stats | null } {
  const profile = useProfile();
  const stats = useMemo(() => (profile ? statsOf(profile) : null), [profile]);
  return { profile, stats };
}

export function useAccount(): AccountState {
  return useSyncExternalStore(subscribeAccount, getAccount, () => LOADING);
}
