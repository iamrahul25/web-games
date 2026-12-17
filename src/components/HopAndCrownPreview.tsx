/** Card scene for Hop & Crown: a red checker jumps two cream ones, lands on the far row and is crowned. Then it starts over. */
const DUR = "6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const S = 40;
/** The middle of a square. */
const at = (row: number, col: number) => ({ x: col * S + S / 2 - 10, y: row * S + S / 2 });
const CROWN = "M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z";
/** The jumper's squares, then when (0 to 1) it takes off and lands. */
const PATH = [at(4, 1), at(2, 3), at(0, 5)];
const T = [0.16, 0.27, 0.34, 0.45];
const GONE = 0.93; // the board is set up again

function Checker({ red }: { red?: boolean }) {
  const [top, low, edge] = red ? ["#e0336c", "#951845", "#6b1032"] : ["#fff6ea", "#c7aa86", "#94795a"];
  return (
    <>
      <ellipse cy="4" rx="16" ry="15.5" fill="#2b0718" opacity=".4" />
      <circle cy="2" r="15.5" fill={edge} />
      <circle r="15.5" fill={top} />
      <circle r="10.5" fill="none" stroke={low} strokeWidth="2" opacity=".75" />
      <path d="M-10.5-7A12.6 12.6 0 0 1 1-12.6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity=".6" />
    </>
  );
}

/** A cream checker that disappears when it is jumped, at time t. */
function Taken({ row, col, t }: { row: number; col: number; t: number }) {
  const p = at(row, col);
  return (
    <g transform={`translate(${p.x} ${p.y})`}>
      <g>
        <animateTransform attributeName="transform" type="scale" values="1;1;0;0;1;1" keyTimes={`0;${t};${t + 0.04};${GONE};${GONE + 0.03};1`} {...loop} />
        <Checker />
      </g>
    </g>
  );
}

export default function HopAndCrownPreview() {
  const [a, b, c] = PATH.map((p) => `${p.x} ${p.y}`);
  const still = [[0, 1], [1, 0], [1, 6], [3, 6], [3, 4], [4, 3], [4, 5]];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#f6dde5" />
      {[0, 1, 2, 3, 4].flatMap((r) =>
        [0, 1, 2, 3, 4, 5, 6].filter((col) => (r + col) % 2).map((col) => <rect key={`${r}${col}`} x={col * S - 10} y={r * S} width={S} height={S} fill="#8b2c58" />),
      )}
      {still.map(([r, col]) => {
        const p = at(r, col);
        return (
          <g key={`${r}${col}`} transform={`translate(${p.x} ${p.y})`}>
            <Checker red={r > 2 && col !== 6} />
          </g>
        );
      })}
      <Taken row={3} col={2} t={(T[0] + T[1]) / 2} />
      <Taken row={1} col={4} t={(T[2] + T[3]) / 2} />
      <g transform={`translate(${a})`}>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={[a, a, b, b, c, c, a, a].join(";")}
          keyTimes={`0;${T.join(";")};${GONE};${GONE + 0.03};1`}
          {...loop}
        />
        <g>
          <animateTransform
            attributeName="transform"
            type="scale"
            values="1;1;1.3;1;1;1.3;1;1"
            keyTimes={`0;${T[0]};${(T[0] + T[1]) / 2};${T[1]};${T[2]};${(T[2] + T[3]) / 2};${T[3]};1`}
            {...loop}
          />
          <Checker red />
          <g>
            <animateTransform attributeName="transform" type="scale" values="0;0;1.4;1;1;0;0" keyTimes={`0;${T[3] + 0.02};${T[3] + 0.07};${T[3] + 0.1};${GONE};${GONE + 0.02};1`} {...loop} />
            <path d={CROWN} transform="scale(.95) translate(-12 -12)" fill="#ffd34a" stroke="#a5700b" strokeWidth="1.3" strokeLinejoin="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}
