"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { API_ORIGIN, HOME_LAYOUT_TAG } from "@/games/home-layout";

/** Rebuilds the home page with the layout that was just saved. Admins only: the API says who is asking. False if it can't be done. */
export async function refreshHomePage(): Promise<boolean> {
  const session = (await cookies()).get("oolo_session");
  if (!session) return false;
  try {
    const res = await fetch(`${API_ORIGIN}/api/admin/me`, { headers: { Cookie: `oolo_session=${session.value}` }, cache: "no-store", signal: AbortSignal.timeout(6000) });
    if (!res.ok) return false;
  } catch {
    return false;
  }
  updateTag(HOME_LAYOUT_TAG);
  return true;
}
