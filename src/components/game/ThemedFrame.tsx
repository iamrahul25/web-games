"use client";

import { useEffect, useRef } from "react";
import { currentTheme, onThemeChange, type Theme } from "@/lib/theme";
import { focusOpenedGame } from "./freeze";
import GameFrame from "./GameFrame";

/**
 * The frame for a standalone game under public/. It passes the site theme into the game page as
 * <html data-theme="light|dark">, which games with a light and dark look (Glaze, Lumen Board, Tumble Brick) read.
 * Games with a single look ignore it. It also gives the game the keyboard, so keys work before the first click.
 */
export default function ThemedFrame({ src, title, className }: { src: string; title: string; className?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const apply = (t: Theme) => {
      try {
        const root = ref.current?.contentDocument?.documentElement;
        if (root) root.dataset.theme = t;
      } catch {
        // Not same-origin: leave the game as it is.
      }
    };
    const frame = ref.current;
    const onLoad = () => {
      apply(currentTheme());
      if (frame) focusOpenedGame(frame);
    };
    frame?.addEventListener("load", onLoad);
    onLoad(); // it may have loaded before this ran
    const off = onThemeChange(apply);
    return () => {
      frame?.removeEventListener("load", onLoad);
      off();
    };
  }, []);

  return <GameFrame ref={ref} src={src} title={title} className={className} allow="fullscreen; autoplay; accelerometer; gyroscope" />;
}
