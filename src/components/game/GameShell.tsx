"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { IconLock } from "@/components/icons";

/*
 * The one layout every game shares around its board: a title with the level tip and a few stat chips, the board
 * as large as the space allows, and a row of controls. Levels open in a popup, as do win and lose results.
 * Colours come from the .gshell tokens in globals.css (flat colours, light and dark).
 */

export function GameShell({
  game,
  eyebrow,
  title,
  tag,
  tip,
  stats,
  meter,
  controls,
  children,
  aspect = 1,
  style,
}: {
  /** The game's name, shown in the accent colour at the start of the small line above the title. */
  game?: string;
  /** Rest of the small line above the title, e.g. "Level 3 of 20". */
  eyebrow?: React.ReactNode;
  /** The current level's name (the game's own name is in the top bar). */
  title: React.ReactNode;
  /** A small tag after the title, e.g. the difficulty. */
  tag?: React.ReactNode;
  /** One or two lines: the current level's tip. */
  tip?: React.ReactNode;
  stats?: React.ReactNode;
  /** A status strip that sits between the board and the controls (sand left, bulbs lit...). */
  meter?: React.ReactNode;
  controls: React.ReactNode;
  /** The board. It fills the space the layout gives it. */
  children: React.ReactNode;
  /** Board width / height, so the column can match the board's width. */
  aspect?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div className="gshell gshell-screen w-full overflow-hidden" style={style}>
      <div className="gshell-layout" style={{ "--g-aspect": aspect } as React.CSSProperties}>
        <motion.header
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="gshell-head gshell-headgrid"
        >
          {(game || eyebrow) && (
            <div className="gshell-eye flex min-w-0 items-center gap-2 truncate text-[12px] leading-5 font-semibold tracking-[0.06em] text-(--g-muted) uppercase">
              {game && <span className="text-(--g-accent)">{game}</span>}
              {game && eyebrow && <span aria-hidden className="h-1 w-1 shrink-0 rounded-full bg-current opacity-50" />}
              {eyebrow && <span className="truncate">{eyebrow}</span>}
            </div>
          )}
          <div className="gshell-info min-w-0">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="gshell-title font-display min-w-0 truncate text-[26px] leading-tight font-bold tracking-tight" title={typeof title === "string" ? title : undefined}>
                {title}
              </h2>
              {tag && (
                <span className="shrink-0 rounded-md bg-(--g-accent-soft) px-1.5 py-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap text-(--g-text)">{tag}</span>
              )}
            </div>
          </div>
          {stats && <div className="gshell-stats">{stats}</div>}
          {tip && <p className="gshell-tip line-clamp-2 text-[14px] leading-snug text-(--g-muted)">{tip}</p>}
        </motion.header>

        <div className="gshell-stage flex min-h-0 min-w-0 items-center justify-center">{children}</div>

        {meter && <div className="gshell-meter">{meter}</div>}

        <motion.nav
          aria-label="Game controls"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.08, ease: "easeOut" }}
          className="gshell-ctrl grid auto-cols-fr grid-flow-col gap-2"
        >
          {controls}
        </motion.nav>
      </div>
    </div>
  );
}

/** Sizes a board of the given width/height ratio to fill the stage, centred. */
export function BoardFit({ aspect, children }: { aspect: number; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const w = Math.floor(Math.min(r.width, r.height * aspect));
      setSize({ w, h: Math.floor(w / aspect) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [aspect]);
  return (
    <div ref={ref} className="flex h-full w-full items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        style={{ width: size.w, height: size.h }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** A small labelled value in the level header. The value pops when `bump` changes. */
export function StatChip({ label, children, bump }: { label: string; children: React.ReactNode; bump?: string | number }) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = ref.current;
    if (!el) return;
    el.classList.remove("gshell-bump");
    void el.offsetWidth;
    el.classList.add("gshell-bump");
  }, [bump]);
  return (
    <div className="gshell-chip">
      <span className="gshell-chip-label">{label}</span>
      <div ref={ref} className="gshell-chip-value font-display tabular-nums">
        {children}
      </div>
    </div>
  );
}

/** A status strip: a label, a bar or other content, and something on the right. */
export function ShellMeter({ label, children, end, alert }: { label: string; children: React.ReactNode; end?: React.ReactNode; alert?: boolean }) {
  return (
    <div
      className={`gshell-meterbar flex h-10 items-center gap-3 rounded-xl bg-(--g-surface) px-3.5 ring-1 transition-colors ${
        alert ? "gshell-nudge ring-(--g-danger)" : "ring-(--g-line)"
      }`}
    >
      <span className={`text-[13px] font-semibold transition-colors ${alert ? "text-(--g-danger)" : "text-(--g-muted)"}`}>{label}</span>
      <div className="min-w-0 flex-1">{children}</div>
      {end && <div className="flex shrink-0 items-center">{end}</div>}
    </div>
  );
}

/** One cell of the control bar: icon above a short label, all cells the same width. */
export function ShellButton({
  icon,
  label,
  onClick,
  active,
  disabled,
  title,
  badge,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title?: string;
  /** A small count in the corner, e.g. boosters left. */
  badge?: number;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.94 }}
      transition={{ type: "spring", stiffness: 500, damping: 26 }}
      aria-pressed={active}
      title={title ?? label}
      className={`gshell-btn relative flex h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl ring-1 transition-colors disabled:opacity-40 ${
        active ? "bg-(--g-accent-soft) text-(--g-text) ring-(--g-accent)" : "bg-(--g-surface) text-(--g-text) ring-(--g-line) hover:bg-(--g-surface-2)"
      }`}
    >
      <span aria-hidden className="grid h-5 w-5 place-items-center [&>svg]:h-5 [&>svg]:w-5">
        {icon}
      </span>
      <span className="text-[12px] leading-none font-semibold">{label}</span>
      {badge !== undefined && (
        <span className="absolute top-1 right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-(--g-accent) px-1 text-[11px] leading-none font-bold text-(--g-accent-fg) tabular-nums">
          {badge}
        </span>
      )}
    </motion.button>
  );
}

/** A flat star for stats, level buttons and results. */
export function ShellStar({ filled, size = 20 }: { filled: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path
        d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z"
        fill={filled ? "var(--g-star)" : "var(--g-star-off)"}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A centred popup over the game. Escape or a tap outside closes it when `onClose` is given. */
export function Sheet({ open, onClose, label, children }: { open: boolean; onClose?: () => void; label: string; children: React.ReactNode }) {
  useEffect(() => {
    if (!open || !onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="sheet"
          role="dialog"
          aria-modal="true"
          aria-label={label}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 grid place-items-center bg-(--g-scrim) p-4 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ y: 28, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 16, scale: 0.98, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[calc(100dvh-32px)] w-full max-w-[460px] overflow-auto rounded-3xl bg-(--g-bg) p-5 text-(--g-text) shadow-2xl ring-1 ring-(--g-line) sm:p-6"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export interface SheetLevel {
  id: number;
  name: string;
}

/** "Choose a level" popup: a grid of numbered buttons with stars, the current level ringed. */
export function LevelSheet({
  open,
  onClose,
  levels,
  stars,
  unlocked,
  current,
  devUnlock,
  onPick,
  extra,
}: {
  open: boolean;
  onClose: () => void;
  /** Shown under the grid, e.g. an endless mode. */
  extra?: React.ReactNode;
  levels: SheetLevel[];
  stars: Record<number, number>;
  unlocked: number;
  current: number;
  devUnlock?: boolean;
  onPick: (id: number) => void;
}) {
  const total = Object.values(stars).reduce((a, b) => a + b, 0);
  const solved = Object.keys(stars).length;
  return (
    <Sheet open={open} onClose={onClose} label="Choose a level">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl leading-tight font-bold">Choose a level</h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-(--g-muted)">
            <ShellStar filled size={15} />
            <span className="tabular-nums">
              {total} / {levels.length * 3}
            </span>
            <span aria-hidden>·</span>
            <span className="tabular-nums">
              {solved} of {levels.length} solved
            </span>
          </p>
        </div>
        <CloseButton onClick={onClose} />
      </div>
      <div className="grid grid-cols-5 gap-2">
        {levels.map((l, i) => {
          const locked = !devUnlock && l.id > unlocked;
          const s = stars[l.id] ?? 0;
          const isCur = l.id === current;
          return (
            <motion.button
              key={l.id}
              type="button"
              disabled={locked}
              initial={{ opacity: 0, y: 10, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.02 * i, type: "spring", stiffness: 420, damping: 26 }}
              whileHover={locked ? undefined : { y: -3 }}
              whileTap={locked ? undefined : { scale: 0.93 }}
              onClick={() => onPick(l.id)}
              title={l.name}
              aria-label={`Level ${l.id}, ${l.name}${locked ? ", locked" : `, ${s} of 3 stars`}`}
              className={`flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl ring-1 transition-colors ${
                locked
                  ? "bg-(--g-surface-2) text-(--g-muted) ring-(--g-line)"
                  : isCur
                    ? "bg-(--g-accent) text-(--g-accent-fg) ring-(--g-accent)"
                    : "bg-(--g-surface) text-(--g-text) ring-(--g-line) hover:ring-(--g-accent)"
              }`}
            >
              <span className="font-display flex h-6 items-center text-xl leading-none font-bold tabular-nums">
                {locked ? <IconLock width={17} height={17} /> : l.id}
              </span>
              {!locked && (
                <span className="flex">
                  {[0, 1, 2].map((k) => (
                    <ShellStar key={k} filled={k < s} size={11} />
                  ))}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
      {extra}
    </Sheet>
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close"
      className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-(--g-surface) ring-1 ring-(--g-line) transition hover:bg-(--g-surface-2) active:scale-95"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    </button>
  );
}

/** Win or lose popup: a badge, a title, optional stars, a note and buttons. */
export function ResultSheet({
  open,
  tone,
  badge,
  title,
  stars,
  note,
  actions,
  onStar,
  extra,
  footer,
}: {
  open: boolean;
  tone: "win" | "lose";
  badge: React.ReactNode;
  title: string;
  /** Stars earned (win only). */
  stars?: number;
  note?: React.ReactNode;
  actions: React.ReactNode;
  /** Called as each earned star lands, e.g. to play a sound. */
  onStar?: (i: number) => void;
  /** Shown between the note and the buttons (e.g. a score table). */
  extra?: React.ReactNode;
  /** Shown under the buttons. */
  footer?: React.ReactNode;
}) {
  return (
    <Sheet open={open} label={title}>
      <div className="flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0.4, rotate: -12, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 14, delay: 0.1 }}
          className={`grid h-16 w-16 place-items-center rounded-2xl text-3xl ${
            tone === "win" ? "bg-(--g-accent) text-(--g-accent-fg)" : "bg-(--g-surface-2) text-(--g-text) ring-1 ring-(--g-line)"
          }`}
        >
          {badge}
        </motion.div>
        <motion.h3
          initial={{ y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="font-display mt-4 text-3xl leading-tight font-bold"
        >
          {title}
        </motion.h3>
        {stars !== undefined && <StarRow stars={stars} onStar={onStar} />}
        {note && <p className="mt-2 max-w-72 text-[15px] leading-snug text-(--g-muted)">{note}</p>}
        {extra}
        <div className="mt-6 flex w-full flex-col gap-2 min-[380px]:flex-row min-[380px]:justify-center [&>*]:min-[380px]:flex-1">{actions}</div>
        {footer}
      </div>
    </Sheet>
  );
}

function StarRow({ stars, onStar }: { stars: number; onStar?: (i: number) => void }) {
  const [fired] = useState(() => new Set<number>());
  return (
    <div className="mt-3 flex items-end gap-1.5" aria-label={`${stars} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          initial={{ scale: 0, rotate: -60 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 12, delay: 0.35 + i * 0.22 }}
          onAnimationStart={() => {
            if (i < stars && !fired.has(i)) {
              fired.add(i);
              setTimeout(() => onStar?.(i), 350 + i * 220);
            }
          }}
          className={i === 1 ? "-translate-y-2" : ""}
        >
          <ShellStar filled={i < stars} size={i === 1 ? 52 : 42} />
        </motion.div>
      ))}
    </div>
  );
}

/** A full-width button for the result popup. */
export function SheetButton({
  children,
  onClick,
  primary,
  icon,
}: {
  children: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold ring-1 transition-colors ${
        primary ? "bg-(--g-accent) text-(--g-accent-fg) ring-(--g-accent)" : "bg-(--g-surface) text-(--g-text) ring-(--g-line) hover:bg-(--g-surface-2)"
      }`}
    >
      {icon && (
        <span aria-hidden className="grid h-5 w-5 place-items-center [&>svg]:h-5 [&>svg]:w-5">
          {icon}
        </span>
      )}
      {children}
    </motion.button>
  );
}

/** The "Best" stat chip: this level's best stars. */
export function BestChip({ stars }: { stars: number }) {
  return (
    <StatChip label="Best">
      <span className="flex gap-px" aria-label={`${stars} of 3 stars`}>
        {[0, 1, 2].map((i) => (
          <ShellStar key={i} filled={i < stars} size={16} />
        ))}
      </span>
    </StatChip>
  );
}

function fmt(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Win popup for timed levels: stars, time and best time, then Replay and Next level (Levels after the last one). */
export function TimedWinSheet({
  result,
  bestMs,
  isLast,
  finalTitle,
  extra,
  onStar,
  onReplay,
  onNext,
  onLevels,
}: {
  result: { stars: number; ms: number; newBest: boolean } | null;
  bestMs?: number;
  isLast: boolean;
  finalTitle: string;
  /** A line above the time, e.g. the words found. */
  extra?: React.ReactNode;
  onStar?: (i: number) => void;
  onReplay: () => void;
  onNext: () => void;
  onLevels: () => void;
}) {
  const best = result && bestMs !== undefined ? Math.min(bestMs, result.ms) : (result?.ms ?? bestMs);
  return (
    <ResultSheet
      open={!!result}
      tone="win"
      badge={<ShellStar filled size={34} />}
      title={isLast ? finalTitle : result?.stars === 3 ? "Perfect!" : "Solved!"}
      stars={result?.stars ?? 0}
      onStar={onStar}
      note={
        result && (
          <>
            {extra && (
              <>
                {extra}
                <br />
              </>
            )}
            Time <b className="text-(--g-text) tabular-nums">{fmt(result.ms)}</b>
            {best !== undefined && (
              <>
                {" · "}
                {result.newBest ? (
                  "New best!"
                ) : (
                  <>
                    Best <b className="text-(--g-text) tabular-nums">{fmt(best)}</b>
                  </>
                )}
              </>
            )}
          </>
        )
      }
      actions={
        <>
          <SheetButton icon={<RestartGlyph />} onClick={onReplay}>
            Replay
          </SheetButton>
          {isLast ? (
            <SheetButton onClick={onLevels} primary>
              All levels
            </SheetButton>
          ) : (
            <SheetButton onClick={onNext} primary>
              Next level
            </SheetButton>
          )}
        </>
      }
    />
  );
}

function RestartGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  );
}
