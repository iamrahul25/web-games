import GameArt from "@/components/GameIcon";
import { GAMES } from "@/games/registry";

const BY_SLUG = new Map(GAMES.map((g) => [g.slug, g]));

export const gameTitle = (slug: string) => BY_SLUG.get(slug)?.title ?? slug;
export const gameMeta = (slug: string) => BY_SLUG.get(slug);

/** The game's icon, or a square with its initial for a slug that is not a game on the site. */
export function GameIcon({ slug, size = 28 }: { slug: string; size?: number }) {
  const g = BY_SLUG.get(slug);
  if (g && g.status !== "soon") return <GameArt slug={slug} size={size} />;
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-[8px] bg-linear-to-br font-semibold text-white ${g?.accent ?? "from-slate-400 to-slate-600"}`}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
    >
      {(g?.title ?? slug).charAt(0)}
    </span>
  );
}

export function GameName({ slug, size = 28, sub }: { slug: string; size?: number; sub?: string }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      <GameIcon slug={slug} size={size} />
      <span className="min-w-0">
        <span className="block truncate font-medium text-(--d-ink)">{gameTitle(slug)}</span>
        {sub && <span className="block truncate text-xs text-(--d-faint)">{sub}</span>}
      </span>
    </span>
  );
}

/** What an attempt's outcome is called on screen, and its fixed categorical colour. */
export const OUTCOMES = {
  win: { label: "Cleared", color: "var(--c-1)" },
  fail: { label: "Failed", color: "var(--c-2)" },
  restart: { label: "Restarted", color: "var(--c-3)" },
  quit: { label: "Gave up", color: "var(--c-4)" },
  end: { label: "Run ended", color: "var(--c-1)" },
} as const;

export const REASONS: Record<string, string> = {
  leave: "Left the page",
  menu: "Back to menu",
  none: "No reason given",
  out_of_moves: "Out of moves",
  time_up: "Ran out of time",
  wrong_jar: "Wrong jar",
  out_of_sand: "Out of sand",
};
export const reasonLabel = (r: string) => REASONS[r] ?? r.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
