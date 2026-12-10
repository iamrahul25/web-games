/** Card scene for Tile Tales: a scrambled picture whose tiles swap and snap back into place. */
const SRC = "/tile-tales/img/winter-village-thumb.webp";
const C = 3, R = 4, TW = 40, TH = 40;
const X0 = 130 - (C * TW) / 2, Y0 = 100 - (R * TH) / 2;

// [tile index, cell it starts in]; the rest sit at home
const SWAPS: [number, number][] = [[1, 9], [9, 1], [4, 6], [6, 4]];

export default function TileTalesPreview() {
  const tiles = Array.from({ length: C * R }, (_, t) => t);
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="tt-bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffe8d9" />
          <stop offset="1" stopColor="#ffd2b3" />
        </linearGradient>
        {tiles.map((t) => (
          <clipPath key={t} id={`tt-c${t}`}>
            <rect x={X0 + (t % C) * TW + 1} y={Y0 + Math.floor(t / C) * TH + 1} width={TW - 2} height={TH - 2} rx={4} />
          </clipPath>
        ))}
      </defs>
      <rect width="260" height="200" fill="url(#tt-bg)" />
      <rect x={X0 - 6} y={Y0 - 6} width={C * TW + 12} height={R * TH + 12} rx={12} fill="#fff" />
      {tiles.map((t) => {
        const swap = SWAPS.find(([id]) => id === t);
        const hx = X0 + (t % C) * TW, hy = Y0 + Math.floor(t / C) * TH;
        const sx = swap ? X0 + (swap[1] % C) * TW : hx, sy = swap ? Y0 + Math.floor(swap[1] / C) * TH : hy;
        const dx = sx - hx, dy = sy - hy;
        return (
          <g key={t}>
            <g clipPath={`url(#tt-c${t})`}>
              <image href={SRC} x={X0} y={Y0} width={C * TW} height={R * TH} preserveAspectRatio="none" />
            </g>
            {swap && (
              <animateTransform
                attributeName="transform"
                type="translate"
                values={`${dx} ${dy};${dx} ${dy};0 0;0 0;${dx} ${dy}`}
                keyTimes="0;0.25;0.45;0.9;1"
                calcMode="spline"
                keySplines="0 0 1 1;0.2 0.9 0.3 1;0 0 1 1;0.5 0 0.5 1"
                dur="4s"
                begin={t === 4 || t === 6 ? "1s" : "0s"}
                repeatCount="indefinite"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
