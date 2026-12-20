"use client";

import { Fragment, useLayoutEffect, useState, type ReactNode } from "react";

/*
 * The site hides the page a player leaves and keeps it for going back (Next's cacheComponents). React runs effect
 * cleanups at that moment, but keeps state and DOM. These two make a play page start clean again on the way back;
 * games in a frame are closed by GameFrame.
 */

/** Starts a React game over once its page has been left: its state would be kept, with the level's clock still counting. */
export function ResetOnLeave({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((n) => n + 1), []);
  return <Fragment key={visit}>{children}</Fragment>;
}

/** Closes the popups of the game bar when the page is left with one open, so the game does not come back under it. */
export function ClosePopupsOnLeave() {
  useLayoutEffect(() => () => document.querySelectorAll<HTMLDialogElement>("main dialog[open]").forEach((d) => d.close()), []);
  return null;
}
