"use client";

import { toggleTheme } from "@/lib/theme";

/**
 * Light/dark switch used on every page. Shows a moon in light mode and a sun in dark mode, purely through CSS
 * (`.theme-icon-moon` / `.theme-icon-sun` in globals.css), so it renders correctly before hydration.
 */
export default function ThemeToggle({ className = "", size = 20 }: { className?: string; size?: number }) {
  return (
    <button type="button" onClick={toggleTheme} aria-label="Toggle dark mode" title="Toggle dark mode" className={`theme-toggle cursor-pointer ${className}`}>
      <svg className="theme-icon-moon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
      </svg>
      <svg className="theme-icon-sun" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <circle cx="12" cy="12" r="4.5" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
