import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { type HomeLayout, upToDate } from "./categories";

/** Where the site's server reaches the API: directly, not through its own /api pass-through (next.config.ts). */
export const API_ORIGIN = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || process.env.API_ORIGIN || "https://oolo.cloud";
export const HOME_LAYOUT_TAG = "home-layout";

/** The last layout that was read, for when the API can't be reached for a moment. */
let last: HomeLayout | null = null;

/** The layout set on /developer#order, or null. Kept until an admin saves another one, which refreshes it (home-actions.ts). */
async function savedLayout(): Promise<HomeLayout | null> {
  "use cache";
  cacheTag(HOME_LAYOUT_TAG);
  try {
    const res = await fetch(`${API_ORIGIN}/api/home-layout`, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    last = ((await res.json()) as { layout: HomeLayout | null }).layout;
    cacheLife("hours");
  } catch (e) {
    console.warn(`The home page's saved order could not be read (${(e as Error).message}). Trying again in a minute.`);
    cacheLife({ stale: 300, revalidate: 60, expire: 3600 });
  }
  return last;
}

/** The home page's rows as they are now. */
export const homeLayout = async () => upToDate(await savedLayout());
