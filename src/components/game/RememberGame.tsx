"use client";

import { useEffect } from "react";
import { rememberGame } from "@/components/home/HomeHeader";

/** Marks this game as the last one played, for the home page's "Continue playing" card. */
export default function RememberGame({ slug }: { slug: string }) {
  useEffect(() => rememberGame(slug), [slug]);
  return null;
}
