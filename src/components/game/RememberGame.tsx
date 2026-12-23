"use client";

import { useEffect } from "react";
import { rememberGame } from "@/lib/recent-games";

/** Marks this game as the last one played, for the home page's "Recently played" row. */
export default function RememberGame({ slug }: { slug: string }) {
  useEffect(() => rememberGame(slug), [slug]);
  return null;
}
