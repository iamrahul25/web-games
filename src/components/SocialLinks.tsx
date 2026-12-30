import type { ReactNode } from "react";
import { PRODUCT_HUNT, SOCIAL } from "@/lib/social";

const MARKS: Record<(typeof SOCIAL)[number]["id"], { color: string; mark: ReactNode }> = {
  instagram: {
    color: "#D62976",
    mark: (
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="5.5" />
        <circle cx="12" cy="12" r="4.2" />
        <path d="M17.2 6.8h.01" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    ),
  },
  youtube: { color: "#E60023", mark: <path fillRule="evenodd" d="M5 5h14a3.5 3.5 0 0 1 3.5 3.5v7A3.5 3.5 0 0 1 19 19H5a3.5 3.5 0 0 1-3.5-3.5v-7A3.5 3.5 0 0 1 5 5Zm5 3.8v6.4l5.5-3.2Z" /> },
  x: { color: "var(--h-text)", mark: <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /> },
  facebook: { color: "#1877F2", mark: <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" /> },
  tiktok: { color: "var(--h-text)", mark: <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-1.77-2.46V9.79a5.7 5.7 0 1 0 4.86 5.61V9.01a7.3 7.3 0 0 0 4.3 1.38V7.3a4.3 4.3 0 0 1-3.24-1.48z" /> },
  discord: {
    color: "#5865F2",
    mark: (
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    ),
  },
  linkedin: { color: "#0A66C2", mark: <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91z" /> },
};

/** The site's social pages as round buttons. */
export default function SocialLinks() {
  return (
    <ul className="flex flex-wrap gap-2">
      {SOCIAL.map((s) => (
        <li key={s.id}>
          <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Oolo Games on ${s.name}`} title={s.name} className="home-social home-press" style={{ color: MARKS[s.id].color }}>
            <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              {MARKS[s.id].mark}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function ProductHuntLink() {
  return (
    <a href={PRODUCT_HUNT} target="_blank" rel="noopener noreferrer" className="home-press inline-flex items-center gap-2.5 rounded-xl border-2 border-[#DA552F] bg-(--h-card) py-1.5 pr-4 pl-2 text-left text-(--h-text)">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden>
        <circle cx="15" cy="15" r="15" fill="#DA552F" />
        <path fill="#fff" fillRule="evenodd" d="M10.5 8h6.2a4.6 4.6 0 0 1 0 9.2h-3.2V22h-3Zm3 3v3.2h3.2a1.6 1.6 0 0 0 0-3.2Z" />
      </svg>
      <span className="leading-tight">
        <span className="home-sub block text-[11px] font-semibold">Find us on</span>
        <span className="block font-bold">Product Hunt</span>
      </span>
    </a>
  );
}
