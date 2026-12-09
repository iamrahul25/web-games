/**
 * Card scene for Twofold: a full solve. A finger drags each tile onto its matching neighbour; the pair merges
 * into double the value, until the whole 3×3 board has folded into a single 128, which celebrates, then the
 * loop restarts. The merge order below is a real solution of this board.
 */
const U = 62;
const X0 = 37;
const Y0 = 7;
const S = U - 8; // tile size
const DUR = "11s";
const SLIDE = 0.045; // how long a drag takes
const f = (n: number) => n.toFixed(4);

// Value → [body, text], as in the game.
const COLORS: Record<number, [string, string]> = {
  2: ["#0ea5e9", "#ffffff"],
  4: ["#0d9488", "#ffffff"],
  8: ["#16a34a", "#ffffff"],
  16: ["#84cc16", "#1a2e05"],
  32: ["#eab308", "#3b2a00"],
  64: ["#f97316", "#ffffff"],
  128: ["#e11d48", "#ffffff"],
};

type Cell = [number, number];
const START: [Cell, number][] = [
  [[0, 0], 2], [[1, 0], 2], [[2, 0], 64],
  [[0, 1], 4], [[1, 1], 8], [[2, 1], 16],
  [[0, 2], 8], [[1, 2], 8], [[2, 2], 16],
];
// [from, to]: the "from" tile slides onto its twin at "to".
const MOVES: [Cell, Cell][] = [
  [[1, 0], [0, 0]], // 2+2 → 4
  [[0, 0], [0, 1]], // 4+4 → 8
  [[0, 1], [1, 1]], // 8+8 → 16
  [[0, 2], [1, 2]], // 8+8 → 16
  [[1, 1], [2, 1]], // 16+16 → 32
  [[1, 2], [2, 2]], // 16+16 → 32
  [[2, 2], [2, 1]], // 32+32 → 64
  [[2, 1], [2, 0]], // 64+64 → 128
];
const FIRST = 0.05;
const GAP = 0.085;
const at = (k: number) => FIRST + k * GAP; // when move k starts
const SOLVED = at(MOVES.length - 1) + SLIDE;
const RESET = 0.95; // everything fades back to the start

const centre = ([c, r]: Cell) => `${X0 + c * U + U / 2} ${Y0 + r * U + U / 2}`;

interface Piece {
  key: string;
  cell: Cell;
  value: number;
  born: number; // 0 = on the board from the start
  gone: number | null; // null = survives to the end
  slideTo?: Cell;
}

/** Replays the moves to list every tile that ever exists, with when it appears, moves and disappears. */
function pieces(): Piece[] {
  const live = new Map<string, Piece>();
  const all: Piece[] = [];
  const id = ([c, r]: Cell) => `${c},${r}`;
  for (const [cell, value] of START) {
    const p: Piece = { key: `s${id(cell)}`, cell, value, born: 0, gone: null };
    live.set(id(cell), p);
    all.push(p);
  }
  MOVES.forEach(([from, to], k) => {
    const src = live.get(id(from))!, dst = live.get(id(to))!;
    const t = at(k) + SLIDE;
    src.slideTo = to;
    src.gone = t;
    dst.gone = t;
    live.delete(id(from));
    const p: Piece = { key: `m${k}`, cell: to, value: dst.value * 2, born: t, gone: null };
    live.set(id(to), p);
    all.push(p);
  });
  return all;
}
const PIECES = pieces();

function Tile({ value }: { value: number }) {
  const [body, fg] = COLORS[value];
  const h = S / 2;
  return (
    <g>
      <rect x={-h} y={-h + 4} width={S} height={S} rx={13} fill={body} opacity={0.5} />
      <rect x={-h} y={-h} width={S} height={S} rx={13} fill={body} />
      <rect x={-h + 6} y={-h + 5} width={S - 12} height={15} rx={8} fill="#fff" opacity={0.28} />
      <text y={2} textAnchor="middle" dominantBaseline="central" fontSize={value >= 100 ? 19 : 22} fontWeight={800} fill={fg} fontFamily="system-ui, sans-serif">
        {value}
      </text>
    </g>
  );
}

export default function TwofoldPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full bg-[#f6f5fb]" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={X0 + (i % 3) * U + 4} y={Y0 + Math.floor(i / 3) * U + 4} width={S} height={S} rx={13} fill="#e9e7f2" />
      ))}

      {/* Moving tiles last, so a dragged tile passes over its twin. */}
      {[...PIECES.filter((p) => !p.slideTo), ...PIECES.filter((p) => p.slideTo)].map((p) => {
        const end = p.gone ?? RESET;
        const opacity =
          p.born === 0
            ? { values: "1;1;0;0;1", keyTimes: `0;${f(end)};${f(end + 0.001)};${f(RESET + 0.02)};1` }
            : p.gone === null
              ? { values: "0;0;1;1;0;0", keyTimes: `0;${f(p.born)};${f(p.born + 0.001)};${f(RESET)};${f(RESET + 0.02)};1` }
              : { values: "0;0;1;1;0;0", keyTimes: `0;${f(p.born)};${f(p.born + 0.001)};${f(end)};${f(end + 0.001)};1` };
        const start = p.gone !== null ? p.gone - SLIDE : 0;
        return (
          <g key={p.key} opacity={p.born === 0 ? 1 : 0}>
            <animate attributeName="opacity" {...opacity} dur={DUR} repeatCount="indefinite" />
            <g transform={`translate(${centre(p.cell)})`}>
              {p.slideTo && (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values={`${centre(p.cell)};${centre(p.cell)};${centre(p.slideTo)};${centre(p.slideTo)};${centre(p.cell)};${centre(p.cell)}`}
                  keyTimes={`0;${f(start)};${f(start + SLIDE)};${f(RESET)};${f(RESET + 0.02)};1`}
                  dur={DUR}
                  repeatCount="indefinite"
                />
              )}
              <g>
                {p.slideTo ? (
                  // A lifted tile grows a little while it is dragged.
                  <animateTransform attributeName="transform" type="scale" values="1;1;1.08;1.08;1;1" keyTimes={`0;${f(start - 0.012)};${f(start)};${f(start + SLIDE)};${f(start + SLIDE + 0.001)};1`} dur={DUR} repeatCount="indefinite" />
                ) : p.born > 0 ? (
                  // A merged tile pops in.
                  <animateTransform attributeName="transform" type="scale" values="0.55;0.55;1.16;1;1" keyTimes={`0;${f(p.born)};${f(p.born + 0.014)};${f(p.born + 0.03)};1`} dur={DUR} repeatCount="indefinite" />
                ) : null}
                <Tile value={p.value} />
              </g>
            </g>
          </g>
        );
      })}

      {/* A ring bursts out of every merge. */}
      {MOVES.map(([, to], k) => {
        const t = at(k) + SLIDE;
        const value = PIECES.find((p) => p.key === `m${k}`)!.value;
        return (
          <circle key={k} r={S / 2} fill="none" stroke={COLORS[value][0]} strokeWidth="4" opacity="0" transform={`translate(${centre(to)})`}>
            <animate attributeName="opacity" values="0;0;.9;0;0" keyTimes={`0;${f(t)};${f(t + 0.002)};${f(t + 0.04)};1`} dur={DUR} repeatCount="indefinite" />
            <animate attributeName="r" values={`${S / 2};${S / 2};${S / 2};${S / 2 + 14};${S / 2 + 14}`} keyTimes={`0;${f(t)};${f(t + 0.002)};${f(t + 0.04)};1`} dur={DUR} repeatCount="indefinite" />
          </circle>
        );
      })}

      {/* The finger that drags each tile. */}
      <g opacity="0">
        <animate
          attributeName="opacity"
          values={["0", ...MOVES.flatMap(() => ["0", "1", "1", "0"]), "0"].join(";")}
          keyTimes={["0", ...MOVES.flatMap((_, k) => [f(at(k) - 0.02), f(at(k) - 0.012), f(at(k) + SLIDE), f(at(k) + SLIDE + 0.008)]), "1"].join(";")}
          dur={DUR}
          repeatCount="indefinite"
        />
        <animateTransform
          attributeName="transform"
          type="translate"
          values={[centre(MOVES[0][0]), ...MOVES.flatMap(([from, to]) => [centre(from), centre(from), centre(to)]), centre(MOVES[0][0])].join(";")}
          keyTimes={["0", ...MOVES.flatMap((_, k) => [f(at(k) - 0.02), f(at(k)), f(at(k) + SLIDE)]), "1"].join(";")}
          dur={DUR}
          repeatCount="indefinite"
        />
        <circle cx="8" cy="10" r="11" fill="#17132b" opacity=".18" />
        <circle cx="8" cy="10" r="7" fill="#fff" stroke="#17132b" strokeWidth="2" />
      </g>

      {/* Solved: the last tile glows and sparkles fly out. */}
      <g transform={`translate(${centre(MOVES[MOVES.length - 1][1])})`} opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${f(SOLVED)};${f(SOLVED + 0.01)};${f(RESET)};${f(RESET + 0.02)};1`} dur={DUR} repeatCount="indefinite" />
        <rect x={-S / 2 - 5} y={-S / 2 - 5} width={S + 10} height={S + 10} rx="17" fill="none" stroke="#fdd535" strokeWidth="4">
          <animate attributeName="opacity" values="1;.35;1" dur="0.9s" repeatCount="indefinite" />
        </rect>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const x = (Math.cos(a) * 52).toFixed(1), y = (Math.sin(a) * 52).toFixed(1);
          return (
            <circle key={i} r="3.5" fill={i % 2 ? "#fdd535" : "#e11d48"}>
              <animate attributeName="cx" values={`0;0;${x};${x}`} keyTimes={`0;${f(SOLVED)};${f(SOLVED + 0.06)};1`} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="cy" values={`0;0;${y};${y}`} keyTimes={`0;${f(SOLVED)};${f(SOLVED + 0.06)};1`} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${f(SOLVED)};${f(SOLVED + 0.01)};${f(SOLVED + 0.08)};1`} dur={DUR} repeatCount="indefinite" />
            </circle>
          );
        })}
      </g>
    </svg>
  );
}
