"use client";

import { motion } from "motion/react";

/**
 * "Back to game" button for the guide under a game. Fades up when scrolled into view, its arrow bobs gently, and
 * on hover the button lifts and the arrow shoots up. Scrolls smoothly back to the top (instantly with reduced motion).
 */
export default function BackToTop({ label = "Back to game" }: { label?: string }) {
  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <motion.button
      type="button"
      onClick={toTop}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      whileHover="hover"
      whileTap={{ scale: 0.95 }}
      className="group mt-6 inline-flex h-11 items-center gap-2.5 rounded-full bg-(--s-text) py-0 pr-5 pl-1.5 text-sm font-semibold text-(--s-bg) shadow-[0_8px_20px_-10px_rgba(0,0,0,0.5)] transition-shadow hover:shadow-[0_14px_28px_-12px_rgba(0,0,0,0.6)]"
      variants={{ hover: { y: -3 } }}
    >
      <span className="relative grid h-8 w-8 place-items-center overflow-hidden rounded-full bg-(--s-bg) text-(--s-text)">
        {/* Soft ring that ripples out on hover */}
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full ring-2 ring-(--s-accent)"
          initial={{ scale: 0.6, opacity: 0 }}
          variants={{ hover: { scale: [0.6, 1.25], opacity: [0.8, 0], transition: { duration: 0.6, repeat: Infinity } } }}
        />
        {/* Idle: a gentle bob. Hover: the arrow shoots up and a new one rises in from below. */}
        <motion.svg
          aria-hidden
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          animate={{ y: [0, -2.5, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          variants={{ hover: { y: [0, -22, 22, 0], transition: { duration: 0.55, times: [0, 0.45, 0.46, 1], ease: "easeInOut" } } }}
        >
          <path d="M12 19V5M5 12l7-7 7 7" />
        </motion.svg>
      </span>
      {label}
    </motion.button>
  );
}
