/**
 * Card scene for 2048: the last moves of a winning game. Each swipe slides the whole board, matching tiles join and
 * double, and the final pair makes the golden 2048. The tiles below are moved by the game's own rules.
 */
const U = 47;
const X0 = 36;
const Y0 = 6;
const S = U - 5; // tile size
const DUR = "8s";
const SLIDE = 0.03; // how long a swipe takes
const RESET = 0.95; // everything fades back to the start
const f = (n: number) => n.toFixed(4);

// Value → [body, text], as in the game.
const COLORS: Record<number, [string, string]> = {
  2: ["#fdfcfa", "#41475c"],
  4: ["#dcf3e9", "#215547"],
  8: ["#a5e2d1", "#0d4a3f"],
  16: ["#58c7c2", "#04363a"],
  128: ["#5a4ecf", "#ffffff"],
  256: ["#8b44c8", "#ffffff"],
  512: ["#c93d8c", "#ffffff"],
  1024: ["#ea5743", "#ffffff"],
  2048: ["#ffb629", "#4d2600"],
};

type Cell = [column: number, row: number];
const START: [Cell, number][] = [
  [[0, 0], 1024], [[1, 0], 512], [[2, 0], 256], [[3, 0], 128],
  [[3, 1], 128],
  [[0, 2], 8], [[2, 2], 8],
  [[1, 3], 4], [[3, 3], 2],
];
// Each swipe, and the new tile that lands after it.
const SWIPES: { dir: "up" | "left"; add?: [Cell, number] }[] = [
  { dir: "up", add: [[3, 3], 2] }, // 128+128 → 256
  { dir: "left", add: [[2, 3], 2] }, // 256+256 → 512
  { dir: "left", add: [[3, 2], 4] }, // 512+512 → 1024
  { dir: "left" }, // 1024+1024 → 2048
];
const at = (k: number) => 0.1 + k * 0.13; // when swipe k starts
const WON = at(SWIPES.length - 1) + SLIDE;

interface Piece {
  key: string;
  value: number;
  born: number; // 0 = on the board from the start
  gone: number | null; // when it joins another tile; null = stays to the end
  merged: boolean;
  path: { t: number; cell: Cell }[]; // where it is, and from when
}

/** Plays the swipes and lists every tile that ever exists. */
function play(): { pieces: Piece[]; merges: { t: number; cell: Cell; value: number }[] } {
  const pieces: Piece[] = START.map(([cell, value], i) => ({ key: `s${i}`, value, born: 0, gone: null, merged: false, path: [{ t: 0, cell }] }));
  const merges: { t: number; cell: Cell; value: number }[] = [];
  const cellOf = (p: Piece) => p.path[p.path.length - 1].cell;
  SWIPES.forEach(({ dir, add }, k) => {
    const t = at(k), end = t + SLIDE;
    const along = dir === "left" ? 0 : 1;
    const live = pieces.filter((p) => p.gone === null);
    for (let line = 0; line < 4; line++) {
      const row = live.filter((p) => cellOf(p)[1 - along] === line).sort((a, b) => cellOf(a)[along] - cellOf(b)[along]);
      let slot = 0;
      let open: Piece | null = null;
      for (const p of row) {
        const joins: Piece | null = open && open.value === p.value ? open : null;
        const cell: Cell = along === 0 ? [joins ? slot - 1 : slot, line] : [line, joins ? slot - 1 : slot];
        p.path.push({ t, cell });
        if (joins) {
          joins.gone = p.gone = end;
          pieces.push({ key: `m${k}-${line}-${slot}`, value: p.value * 2, born: end, gone: null, merged: true, path: [{ t: end, cell }] });
          merges.push({ t: end, cell, value: p.value * 2 });
          open = null;
        } else {
          open = p;
          slot++;
        }
      }
    }
    if (add) pieces.push({ key: `a${k}`, value: add[1], born: end + 0.005, gone: null, merged: false, path: [{ t: end, cell: add[0] }] });
  });
  return { pieces, merges };
}
const { pieces: PIECES, merges: MERGES } = play();

const centre = ([c, r]: Cell) => `${X0 + c * U + U / 2} ${Y0 + r * U + U / 2}`;

/** The tile's slides as SMIL frames: it waits, glides during a swipe, and is back at its start after the reset. */
function track(p: Piece) {
  const first = centre(p.path[0].cell);
  const values = [first];
  const times = [0];
  for (let i = 1; i < p.path.length; i++) {
    values.push(centre(p.path[i - 1].cell), centre(p.path[i].cell));
    times.push(p.path[i].t, p.path[i].t + SLIDE);
  }
  values.push(values[values.length - 1], first, first);
  times.push(RESET + 0.02, RESET + 0.021, 1);
  return { values: values.join(";"), keyTimes: times.map(f).join(";") };
}

function Tile({ value }: { value: number }) {
  const [body, ink] = COLORS[value];
  const h = S / 2;
  const size = value >= 1000 ? 15 : value >= 100 ? 18 : 22;
  return (
    <g>
      <rect x={-h} y={-h} width={S} height={S} rx={8} fill={body} />
      <rect x={-h} y={-h} width={S} height={S} rx={8} fill="#14163a" opacity={0.13} />
      <rect x={-h} y={-h} width={S} height={S - 2.5} rx={8} fill={body} />
      <text y={1} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={700} fill={ink} fontFamily="Fredoka, system-ui, sans-serif">
        {value}
      </text>
    </g>
  );
}

export default function Game2048Preview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="g2048-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9bd" />
          <stop offset="1" stopColor="#ffb08a" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#g2048-sky)" />
      <rect x={X0 - 2.5} y={Y0 - 2.5} width={U * 4 + 5} height={U * 4 + 5} rx="13" fill="#d6dae6" />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={X0 + (i % 4) * U + 2.5} y={Y0 + Math.floor(i / 4) * U + 2.5} width={S} height={S} rx={8} fill="#c7cddc" />
      ))}

      {PIECES.map((p) => {
        const end = p.gone ?? RESET;
        const opacity =
          p.born === 0
            ? { values: "1;1;0;0;1", keyTimes: `0;${f(end)};${f(end + 0.001)};${f(RESET + 0.03)};1` }
            : { values: "0;0;1;1;0;0", keyTimes: `0;${f(p.born)};${f(p.born + 0.001)};${f(end)};${f(p.gone === null ? end + 0.02 : end + 0.001)};1` };
        return (
          <g key={p.key} opacity={p.born === 0 ? 1 : 0}>
            <animate attributeName="opacity" {...opacity} dur={DUR} repeatCount="indefinite" />
            <g transform={`translate(${centre(p.path[0].cell)})`}>
              {p.path.length > 1 && <animateTransform attributeName="transform" type="translate" {...track(p)} dur={DUR} repeatCount="indefinite" />}
              <g>
                {p.born > 0 && (
                  <animateTransform
                    attributeName="transform"
                    type="scale"
                    values={p.merged ? "0.9;0.9;1.18;1;1" : "0.4;0.4;1.05;1;1"}
                    keyTimes={`0;${f(p.born)};${f(p.born + 0.016)};${f(p.born + 0.032)};1`}
                    dur={DUR}
                    repeatCount="indefinite"
                  />
                )}
                <Tile value={p.value} />
              </g>
            </g>
          </g>
        );
      })}

      {/* A ripple leaves every merge. */}
      {MERGES.map(({ t, cell, value }, i) => {
        const far = value === 2048 ? 40 : 14;
        const times = `0;${f(t)};${f(t + 0.002)};${f(t + 0.07)};1`;
        const grow = (a: number, b: number) => `${a};${a};${a};${b};${b}`;
        return (
          <g key={i} transform={`translate(${centre(cell)})`}>
            <rect x={-S / 2} y={-S / 2} width={S} height={S} rx="9" fill="none" stroke={COLORS[value][0]} strokeWidth="4" opacity="0">
              <animate attributeName="opacity" values="0;0;.9;0;0" keyTimes={times} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="x" values={grow(-S / 2, -S / 2 - far)} keyTimes={times} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="y" values={grow(-S / 2, -S / 2 - far)} keyTimes={times} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="width" values={grow(S, S + far * 2)} keyTimes={times} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="height" values={grow(S, S + far * 2)} keyTimes={times} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="rx" values={grow(9, 9 + far / 2)} keyTimes={times} dur={DUR} repeatCount="indefinite" />
            </rect>
          </g>
        );
      })}

      {/* 2048: sparks in the colours of the tiles that led here. */}
      <g transform={`translate(${centre([0, 0])})`}>
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const reach = i % 2 ? 70 : 50;
          const x = (Math.cos(a) * reach).toFixed(1), y = (Math.sin(a) * reach).toFixed(1);
          const times = `0;${f(WON)};${f(WON + 0.1)};1`;
          return (
            <circle key={i} r="3.4" fill={["#ffb629", "#ea5743", "#c93d8c", "#58c7c2"][i % 4]} opacity="0">
              <animate attributeName="cx" values={`0;0;${x};${x}`} keyTimes={times} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="cy" values={`0;0;${y};${y}`} keyTimes={times} dur={DUR} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${f(WON)};${f(WON + 0.01)};${f(WON + 0.13)};1`} dur={DUR} repeatCount="indefinite" />
            </circle>
          );
        })}
      </g>
    </svg>
  );
}
