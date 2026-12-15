/** Card scene for Chess: a corner of the board where White's queen swings across, gives mate, and the black king falls. */
const S = 50, DUR = "6s";
const art = (id: string) => `/chess/art/${id}.svg`;
const DARK = Array.from({ length: 24 }, (_, i) => [i % 6, Math.floor(i / 6)]).filter(([x, y]) => (x + y) % 2);

/** Pieces that stay put: which one, and its column and row. */
const STILL: [string, number, number][] = [["bR", 2, 0], ["bP", 2, 1], ["bP", 4, 1], ["wP", 1, 3], ["wK", 0, 3], ["wB", 1, 2], ["bN", 0, 0]];
const KING = { x: 3, y: 0 };
const spline = (n: number) => Array.from({ length: n }, () => ".4 0 .2 1").join(";");

export default function ChessPreview() {
  const hit = `${(KING.x + 0.5) * S} ${(KING.y + 0.5) * S}`;
  return (
    <svg viewBox="20 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="300" height="200" fill="#ebecd0" />
      {DARK.map(([x, y]) => (
        <rect key={`${x}${y}`} x={x * S} y={y * S} width={S} height={S} fill="#739552" />
      ))}
      {/* the squares the queen leaves and reaches */}
      {[[5, 3], [3, 1]].map(([x, y]) => (
        <rect key={x} x={x * S} y={y * S} width={S} height={S} fill="#ffde32" opacity="0">
          <animate attributeName="opacity" values="0;0;.55;.55;0" keyTimes="0;.24;.3;.93;1" dur={DUR} repeatCount="indefinite" />
        </rect>
      ))}
      <circle cx={(KING.x + 0.5) * S} cy={(KING.y + 0.5) * S} r="25" fill="#f0281c" opacity="0">
        <animate attributeName="opacity" values="0;0;.85;.6;.6;0" keyTimes="0;.33;.37;.45;.93;1" dur={DUR} repeatCount="indefinite" />
      </circle>
      {STILL.map(([id, x, y]) => (
        <image key={`${id}${x}${y}`} href={art(id)} x={x * S} y={y * S} width={S} height={S} />
      ))}
      <g>
        <animateTransform attributeName="transform" type="rotate" values={`0 ${hit};0 ${hit};-12 ${hit};96 ${hit};84 ${hit};90 ${hit};90 ${hit};0 ${hit}`} keyTimes="0;.42;.46;.54;.57;.6;.93;1" calcMode="spline" keySplines={spline(7)} dur={DUR} repeatCount="indefinite" />
        <image href={art("bK")} x={KING.x * S} y={KING.y * S} width={S} height={S} />
      </g>
      <g>
        <animateTransform attributeName="transform" type="translate" values="100 100;100 100;0 0;0 0;100 100" keyTimes="0;.2;.33;.93;1" calcMode="spline" keySplines={spline(4)} dur={DUR} repeatCount="indefinite" />
        <image href={art("wQ")} x={3 * S} y={S} width={S} height={S} />
      </g>
    </svg>
  );
}
