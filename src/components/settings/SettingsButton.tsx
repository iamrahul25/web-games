"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { freezeGame, gameFrame } from "@/components/game/freeze";
import { canSignIn } from "@/components/player/GoogleSignIn";
import { signOut } from "@/lib/player/account";
import { useAccount } from "@/lib/player/hooks";
import { onThemeChange, setTheme, themeChoice, type ThemeChoice } from "@/lib/theme";
import { currentSize, onSizeChange, setSize, UI_SIZES, type UiSize } from "@/lib/ui-size";
import { CARD_MOTIONS, currentCardMotion, onCardMotionChange, setCardMotion, type CardMotion } from "@/lib/card-motion";
import "./settings.css";

/** Icons for the card animation choice: sparkles (live animation), a film frame (recorded video) and a gamepad (gameplay). */
const SPARK = "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6";
const FILM = "M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4";
const PAD = "M7 7h10a5 5 0 0 1 5 5v2.5a2.5 2.5 0 0 1-4.6 1.4L16.5 15h-9l-.9.9A2.5 2.5 0 0 1 2 14.5V12a5 5 0 0 1 5-5zM8 9.5v3M6.5 11h3M15.5 11h.01M17.5 11h.01";
const MOTION_ICONS: Record<CardMotion, string> = { animation: SPARK, video: FILM, gameplay: PAD };

const THEMES: { id: ThemeChoice; name: string; path: string }[] = [
  { id: "light", name: "Light", path: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" },
  { id: "dark", name: "Dark", path: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" },
  { id: "auto", name: "System", path: "M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9 20h6M12 16v4" },
];

const Line = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

/** The gear in every top bar. It opens the one place for text size, light or dark, and the account. */
export default function SettingsButton({ className = "", size = 20 }: { className?: string; size?: number }) {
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
  // Runs however the panel closes (button, backdrop or Escape).
  const closed = () => {
    setOpen(false);
    resume.current?.();
    resume.current = null;
    const frame = gameFrame(button.current);
    if (!frame) return;
    // Hand the keyboard back to the game, so Space doesn't press this button again.
    button.current?.blur();
    frame.contentWindow?.focus();
  };

  return (
    <>
      <button ref={button} type="button" aria-label="Settings" title="Settings" aria-haspopup="dialog" onClick={show} className={className}>
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12.2 2h-.4a2 2 0 0 0-2 2v.2a2 2 0 0 1-1 1.7l-.4.3a2 2 0 0 1-2 0l-.2-.1a2 2 0 0 0-2.7.7l-.2.4a2 2 0 0 0 .7 2.7l.2.1a2 2 0 0 1 1 1.7v.6a2 2 0 0 1-1 1.7l-.2.1a2 2 0 0 0-.7 2.7l.2.4a2 2 0 0 0 2.7.7l.2-.1a2 2 0 0 1 2 0l.4.3a2 2 0 0 1 1 1.7v.2a2 2 0 0 0 2 2h.4a2 2 0 0 0 2-2v-.2a2 2 0 0 1 1-1.7l.4-.3a2 2 0 0 1 2 0l.2.1a2 2 0 0 0 2.7-.7l.2-.4a2 2 0 0 0-.7-2.7l-.2-.1a2 2 0 0 1-1-1.7v-.6a2 2 0 0 1 1-1.7l.2-.1a2 2 0 0 0 .7-2.7l-.2-.4a2 2 0 0 0-2.7-.7l-.2.1a2 2 0 0 1-2 0l-.4-.3a2 2 0 0 1-1-1.7V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        className="set"
        aria-labelledby="set-title"
        onClose={closed}
        onClick={(e) => e.target === dialog.current && outside(e, dialog.current) && close()}
        // Keys pressed in here must not reach a game's own shortcuts.
        onKeyDown={(e) => e.stopPropagation()}
      >
        {open && <Panel close={close} />}
      </dialog>
    </>
  );
}

/** A press on the dimmed page also targets the dialog, as does one on the panel's own padding: only the first closes it. */
function outside(e: React.MouseEvent, el: HTMLElement) {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
}

function Panel({ close }: { close: () => void }) {
  const size = useSyncExternalStore(onSizeChange, currentSize, () => "normal" as UiSize);
  const theme = useSyncExternalStore(onThemeChange, themeChoice, () => "auto" as ThemeChoice);
  const motion = useSyncExternalStore(onCardMotionChange, currentCardMotion, () => "animation" as CardMotion);
  const account = useAccount();

  return (
    <>
      <div className="set-h">
        <h2 id="set-title">Settings</h2>
        <button type="button" className="set-x" aria-label="Close settings" onClick={close}>
          <Line d="M6 6l12 12M18 6 6 18" />
        </button>
      </div>

      <fieldset>
        <legend className="set-k">Text size</legend>
        <div className="set-o">
          {UI_SIZES.map((s, i) => (
            <label key={s.id}>
              <input type="radio" name="ui-size" checked={size === s.id} onChange={() => setSize(s.id)} />
              <b style={{ fontSize: 14 + i * 4 }} aria-hidden>
                A
              </b>
              {s.name}
            </label>
          ))}
        </div>
        <p className="set-n">Buttons and cards grow with the text. Games always fit your screen.</p>
      </fieldset>

      <fieldset>
        <legend className="set-k">Theme</legend>
        <div className="set-o">
          {THEMES.map((t) => (
            <label key={t.id}>
              <input type="radio" name="ui-theme" checked={theme === t.id} onChange={() => setTheme(t.id)} />
              <Line d={t.path} />
              {t.name}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="set-k">Card animations</legend>
        <div className="set-o">
          {CARD_MOTIONS.map((m) => (
            <label key={m.id}>
              <input type="radio" name="ui-card-motion" checked={motion === m.id} onChange={() => setCardMotion(m.id)} />
              <Line d={MOTION_ICONS[m.id]} />
              {m.name}
            </label>
          ))}
        </div>
        <p className="set-n">Video plays a recorded clip of each card instead of drawing it live: lighter on slower devices, and saved by your browser after the first view. Gameplay video shows the real game being played, on games that have one.</p>
      </fieldset>

      {account.status === "signed-in" && (
        <div className="set-a">
          <Link className="set-p" href="/profile" onClick={close} title="Your profile">
            <p>{account.user.name.trim() || "Player"}</p>
            <p>{account.user.email}</p>
          </Link>
          <button type="button" className="set-b" onClick={signOut}>
            <Line d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9" size={17} />
            Sign out
          </button>
        </div>
      )}
      {canSignIn(account) && (
        <div className="set-a">
          <div>
            <p>Not signed in</p>
            <p>Saved on this device only</p>
          </div>
          <Link className="set-b" href="/profile#sign-in" onClick={close}>
            Sign in
          </Link>
        </div>
      )}
      {account.status === "unavailable" && !canSignIn(account) && (
        <div className="set-a">
          <div>
            <p>Account</p>
            <p>Sign-in isn&apos;t available right now</p>
          </div>
        </div>
      )}
    </>
  );
}
