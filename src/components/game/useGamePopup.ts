"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { freezeGame, gameFrame } from "./freeze";

/**
 * A popup of the game bar (How to play, Leaderboard, Settings). The game stands still while it is open, however it is
 * closed (button, backdrop or Escape), and gets the keyboard back afterwards. Works without a game on the page too.
 *
 *   <button ref={button} onClick={show}>  <dialog ref={dialog} {...popup}>
 */
export function useGamePopup() {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const resume = useRef<(() => void) | null>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
    resume.current ??= freezeGame(gameFrame(button.current));
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

  // The page was left with the popup open (the Back button): the site keeps it hidden, and it must not come back covered.
  useLayoutEffect(() => {
    const el = dialog.current;
    return () => el?.close();
  }, []);

  const popup = {
    onClose: () => {
      setOpen(false);
      resume.current?.();
      resume.current = null;
      const frame = gameFrame(button.current);
      if (!frame) return;
      // Hand the keyboard back to the game, so Space doesn't press this button again.
      button.current?.blur();
      frame.contentWindow?.focus();
    },
    // Keys pressed in here must not reach a game's own shortcuts.
    onKeyDown: (e: React.KeyboardEvent) => e.stopPropagation(),
  };
  return { dialog, button, open, show, close, popup };
}
