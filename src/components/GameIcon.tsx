/**
 * A game's own icon (public/icons/<slug>.svg), for places that name a game without room for its animated art.
 * It always sits beside the game's name, so it stays silent for screen readers.
 */
export default function GameIcon({ slug, size = 28, className = "" }: { slug: string; size?: number; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/icons/${slug}.svg`} alt="" width={size} height={size} draggable={false} className={`flex-none ${className}`} style={{ width: size, height: size }} />
  );
}
