"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import GameIcon from "@/components/GameIcon";
import { playPath, popularGames } from "@/games/links";
import { searchGames } from "@/games/search";
import "./search.css";

/** Most results a search shows; the rest are one more letter away. */
const MAX = 8;

const Glass = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.6-3.6" />
  </svg>
);

/**
 * The header's search: a button (or "/" or Ctrl+K anywhere) opens a box that finds games as you type.
 * The search runs in the page over the game list, so results change on every key with no request.
 */
export default function SearchButton({ className = "", labelClassName = "" }: { className?: string; labelClassName?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    if (dialog.current?.open) return;
    setOpen(true);
    dialog.current?.showModal();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) {
        e.preventDefault();
        show();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button type="button" onClick={show} aria-label="Search games" title="Search games (Ctrl+K)" aria-haspopup="dialog" className={className}>
        <Glass size={19} />
        <span className={labelClassName}>
          Search
          <kbd className="srch-kbd">/</kbd>
        </span>
      </button>
      <dialog
        ref={dialog}
        className="srch"
        aria-label="Search games"
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        {open && <Panel close={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}

function Panel({ close }: { close: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);

  const searching = query.trim() !== "";
  const found = useMemo(() => (searching ? searchGames(query) : popularGames("", [], MAX)), [query, searching]);
  const shown = found.slice(0, MAX);
  const at = Math.min(active, Math.max(shown.length - 1, 0));

  // Keep the picked row in sight when the arrows move past the edge.
  useEffect(() => {
    list.current?.children[at]?.scrollIntoView({ block: "nearest" });
  }, [at]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!shown.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((at + step + shown.length) % shown.length);
    } else if (e.key === "Enter" && shown[at]) {
      e.preventDefault();
      router.push(playPath(shown[at].slug));
      close();
    }
  };

  return (
    <div className="srch-panel" onKeyDown={onKeyDown}>
      <div role="search" className="srch-field">
        <Glass size={20} />
        <input
          autoFocus
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          placeholder="Search games…"
          aria-label="Search games"
          aria-controls="srch-results"
          aria-activedescendant={shown[at] ? `srch-${shown[at].slug}` : undefined}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
        />
        <button type="button" className="srch-esc" onClick={close} aria-label="Close search">
          Esc
        </button>
      </div>

      <p className="srch-head" aria-live="polite">
        {!searching ? "Popular games" : found.length ? `${found.length} ${found.length === 1 ? "game" : "games"}` : "No games found"}
      </p>
      {searching && !found.length && <p className="srch-none">Try another word, like “puzzle”, “cards” or “racing”.</p>}

      <ul ref={list} id="srch-results" role="listbox" aria-label="Games" className="srch-list">
        {shown.map((g, i) => (
          <li key={g.slug} id={`srch-${g.slug}`} role="option" aria-selected={i === at}>
            <Link href={playPath(g.slug)} onClick={close} onMouseMove={() => i !== at && setActive(i)} className="srch-item" tabIndex={-1}>
              <GameIcon slug={g.slug} size={40} className="rounded-[10px]" />
              <span className="srch-text">
                <span className="srch-title">{g.title}</span>
                <span className="srch-tag">{g.tagline}</span>
              </span>
              <span className="srch-go" aria-hidden>
                Play
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
