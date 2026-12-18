/** Card scene for Tile Tales: two pairs of tiles in the winter village picture swap back into place, the seams close and a shine runs across the finished picture. */
const DUR = "5s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const SRC = "/tile-tales/img/winter-village-thumb.webp";
const SEAM = "#ecebe6";
// the 3:4 picture, cut 4 x 5 like the game, scaled so its four columns span the card; the card shows rows 1-4
const TW = 67.5, TH = 72, X0 = -5, Y0 = -116;
const GAP = 1.5, RAD = 6;
const SPLINE = "0.25 0.1 0.25 1";

type Cell = [number, number];
const cellX = ([, c]: Cell) => X0 + c * TW;
const cellY = ([r]: Cell) => Y0 + r * TH;

/** Each swap is a pair of tiles sitting in each other's cells, and when it happens (fraction of the loop). */
const SWAPS: { a: Cell; b: Cell; from: number; to: number }[] = [
  { a: [2, 1], b: [3, 3], from: 0.1, to: 0.26 },
  { a: [2, 2], b: [3, 0], from: 0.34, to: 0.5 },
];
const TILES = SWAPS.flatMap(({ a, b, from, to }) => [
  { home: a, start: b, from, to },
  { home: b, start: a, from, to },
]);

/** A tile's rounded face, inset from its cell so the seam shows around it. */
const face = (x: number, y: number) => {
  const w = TW - GAP * 2, h = TH - GAP * 2;
  return `M${x + GAP + RAD} ${y + GAP}h${w - RAD * 2}a${RAD} ${RAD} 0 0 1 ${RAD} ${RAD}v${h - RAD * 2}a${RAD} ${RAD} 0 0 1 ${-RAD} ${RAD}h${-(w - RAD * 2)}a${RAD} ${RAD} 0 0 1 ${-RAD} ${-RAD}v${-(h - RAD * 2)}a${RAD} ${RAD} 0 0 1 ${RAD} ${-RAD}Z`;
};

export default function TileTalesPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        {/* one cell of seam: the cell minus the tile's rounded face */}
        <pattern id="tt-seam" x={X0} y={Y0} width={TW} height={TH} patternUnits="userSpaceOnUse">
          <path d={`M0 0H${TW}V${TH}H0Z${face(0, 0)}`} fill={SEAM} fillRule="evenodd" />
        </pattern>
        {TILES.map(({ home }, i) => (
          <clipPath key={i} id={`tt-c${i}`}>
            <path d={face(cellX(home), cellY(home))} />
          </clipPath>
        ))}
        <linearGradient id="tt-shine" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* the finished picture underneath: every tile that is already home */}
      <image href={SRC} x={X0} y={Y0} width={TW * 4} height={TH * 5} preserveAspectRatio="none" />

      {/* seams between the tiles, and the empty cells a swap leaves behind; all close when the picture is done */}
      <g>
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;0.56;0.62;0.88;0.94;1`} {...loop} />
        <rect width="260" height="200" fill="url(#tt-seam)" />
        {TILES.map(({ home }, i) => (
          <rect key={i} x={cellX(home)} y={cellY(home)} width={TW} height={TH} fill={SEAM} />
        ))}
      </g>

      {/* the four tiles out of place, sliding home in pairs; once solved they hide (unseen, the picture below matches)
          and jump back to their scrambled cells */}
      <g>
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;0.86;0.861;0.88;0.94;1`} {...loop} />
        {TILES.map(({ home, start, from, to }, i) => {
          const d = `${cellX(start) - cellX(home)} ${cellY(start) - cellY(home)}`;
          return (
            <g key={i} transform={`translate(${d})`}>
              <animateTransform
                attributeName="transform"
                type="translate"
                values={`${d};${d};0 0;0 0;${d};${d}`}
                keyTimes={`0;${from};${to};0.87;0.871;1`}
                calcMode="spline"
                keySplines={`0 0 1 1;${SPLINE};0 0 1 1;0 0 1 1;0 0 1 1`}
                {...loop}
              />
              <g clipPath={`url(#tt-c${i})`}>
                <image href={SRC} x={X0} y={Y0} width={TW * 4} height={TH * 5} preserveAspectRatio="none" />
              </g>
            </g>
          );
        })}
      </g>

      {/* the payoff: one shine across the finished picture */}
      <polygon points="0,0 70,0 30,200 -40,200" fill="url(#tt-shine)" transform="translate(-80 0)">
        <animateTransform attributeName="transform" type="translate" values="-80 0;-80 0;300 0;300 0" keyTimes="0;0.6;0.78;1" calcMode="spline" keySplines="0 0 1 1;0.4 0 0.6 1;0 0 1 1" {...loop} />
      </polygon>
    </svg>
  );
}
