/**
 * Card scene for Critter Crate: a 4×4 crate. The fox and panda are already packed; the frog, chick and
 * caterpillar are dragged in from the shelf one by one, each snapping into the gap it fits, until every
 * square is filled and the crate is done.
 */
const C = 26;
const OX = 22, OY = 38; // crate's top-left square
const DUR = "7s";
const f = (n: number) => n.toFixed(3);

type Cell = [number, number];
interface Critter {
  name: string;
  cells: Cell[];
  fill: string;
  shade: string;
  /** Square the face sits on. */
  face: Cell;
  /** Where it waits (top-left, in px), and when it is dragged in; placed critters have no shelf spot. */
  shelf?: [number, number];
  at?: number;
}

const CRITTERS: Critter[] = [
  { name: "fox", cells: [[0, 0], [0, 1], [0, 2], [1, 2]], fill: "#f58a37", shade: "#b85a1c", face: [0, 0] },
  { name: "panda", cells: [[2, 0], [3, 0], [2, 1], [3, 1]], fill: "#fbfaf5", shade: "#b9b6ab", face: [2.5, 0.5] },
  { name: "frog", cells: [[2, 2], [3, 2]], fill: "#86d44f", shade: "#4f9a2a", face: [2.5, 2], shelf: [150, 50], at: 0.08 },
  { name: "chick", cells: [[1, 0], [1, 1]], fill: "#ffd84a", shade: "#d6a514", face: [1, 0], shelf: [222, 24], at: 0.3 },
  { name: "caterpillar", cells: [[0, 3], [1, 3], [2, 3], [3, 3]], fill: "#b18cff", shade: "#7653c9", face: [0, 3], shelf: [146, 124], at: 0.52 },
];
const MOVE = 0.14; // how long a drag takes
const DONE = 0.72; // every square filled

/** A critter's body: its squares merged into one rounded block, with a darker base for depth. */
function Body({ c }: { c: Critter }) {
  const minX = Math.min(...c.cells.map(([x]) => x)), minY = Math.min(...c.cells.map(([, y]) => y));
  const has = (x: number, y: number) => c.cells.some(([a, b]) => a === x && b === y);
  const parts = (fill: string, dy: number) =>
    c.cells.flatMap(([x, y]) => {
      const px = (x - minX) * C, py = (y - minY) * C + dy;
      const out = [<rect key={`${x}-${y}`} x={px + 2} y={py + 2} width={C - 4} height={C - 4} rx="7" fill={fill} />];
      if (has(x + 1, y)) out.push(<rect key={`${x}-${y}h`} x={px + C / 2} y={py + 2} width={C} height={C - 4} fill={fill} />);
      if (has(x, y + 1)) out.push(<rect key={`${x}-${y}v`} x={px + 2} y={py + C / 2} width={C - 4} height={C} fill={fill} />);
      return out;
    });
  const [fx, fy] = c.face;
  const cx = (fx - minX) * C + C / 2, cy = (fy - minY) * C + C / 2;
  return (
    <g>
      {c.name === "fox" && <path d={`M${cx - 9} ${cy - 9}l2-9 6 6zM${cx + 9} ${cy - 9}l-2-9-6 6z`} fill={c.fill} />}
      {c.name === "panda" && (
        <>
          <circle cx={cx - 14} cy={cy - 20} r="6" fill="#2b2b2b" />
          <circle cx={cx + 14} cy={cy - 20} r="6" fill="#2b2b2b" />
        </>
      )}
      {parts(c.shade, 2)}
      {parts(c.fill, 0)}
      {/* Face */}
      {c.name === "panda" ? (
        <>
          <ellipse cx={cx - 8} cy={cy - 3} rx="5" ry="6" fill="#2b2b2b" />
          <ellipse cx={cx + 8} cy={cy - 3} rx="5" ry="6" fill="#2b2b2b" />
          <circle cx={cx - 8} cy={cy - 3} r="1.8" fill="#fff" />
          <circle cx={cx + 8} cy={cy - 3} r="1.8" fill="#fff" />
          <ellipse cx={cx} cy={cy + 6} rx="2.6" ry="1.8" fill="#1d1d1d" />
        </>
      ) : (
        <>
          <circle cx={cx - 5} cy={cy - 2} r="2.2" fill="#20170f" />
          <circle cx={cx + 5} cy={cy - 2} r="2.2" fill="#20170f" />
          <circle cx={cx - 4.4} cy={cy - 2.7} r=".7" fill="#fff" />
          <circle cx={cx + 5.6} cy={cy - 2.7} r=".7" fill="#fff" />
          {c.name === "chick" ? (
            <path d={`M${cx - 3} ${cy + 3}l3 3 3-3z`} fill="#f2762e" />
          ) : (
            <path d={`M${cx - 3.5} ${cy + 4}q3.5 3 7 0`} stroke="#20170f" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          )}
          {c.name === "fox" && <ellipse cx={cx} cy={cy + 6} rx="6" ry="3.5" fill="#fff4e4" opacity=".9" />}
        </>
      )}
    </g>
  );
}

export default function CritterCratePreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#84bbb1" />
      <rect y="156" width="260" height="44" fill="#6b4529" />
      <path d="M0 156h260" stroke="#5f8f3c" strokeWidth="4" />
      {/* Shelf for the critters still to pack. */}
      <rect x="144" y="80" width="112" height="7" rx="3" fill="#a4672f" />
      <path d="M156 87v16M244 87v16" stroke="#7a4a22" strokeWidth="4" />

      {/* Crate */}
      <rect x={OX - 8} y={OY - 8} width={4 * C + 16} height={4 * C + 16} rx="4" fill="#d39a5c" stroke="#7a4a22" strokeWidth="1.5" />
      <rect x={OX - 4} y={OY - 4} width={4 * C + 8} height={4 * C + 8} fill="none" stroke="#a4672f" strokeWidth="3" strokeDasharray="1.5 2" />
      <rect x={OX} y={OY} width={4 * C} height={4 * C} fill="#5a3a2e" />
      {Array.from({ length: 16 }, (_, i) => (
        <rect key={i} x={OX + (i % 4) * C + 1} y={OY + Math.floor(i / 4) * C + 1} width={C - 2} height={C - 2} rx="2" fill="#62423a" />
      ))}
      {/* A full crate glows. */}
      <rect x={OX - 8} y={OY - 8} width={4 * C + 16} height={4 * C + 16} rx="4" fill="none" stroke="#fff6b0" strokeWidth="4" opacity="0">
        <animate attributeName="opacity" values="0;0;1;.4;1;0;0" keyTimes={`0;${f(DONE)};${f(DONE + 0.03)};${f(DONE + 0.08)};${f(DONE + 0.13)};0.9;1`} dur={DUR} repeatCount="indefinite" />
      </rect>

      {CRITTERS.map((c) => {
        const minX = Math.min(...c.cells.map(([x]) => x)), minY = Math.min(...c.cells.map(([, y]) => y));
        const home = `${OX + minX * C} ${OY + minY * C}`;
        if (!c.shelf || c.at === undefined) {
          return (
            <g key={c.name} transform={`translate(${home})`}>
              <Body c={c} />
            </g>
          );
        }
        const [sx, sy] = c.shelf;
        const t = c.at;
        const lift = `${(sx + OX + minX * C) / 2} ${Math.min(sy, OY + minY * C) - 22}`;
        return (
          <g key={c.name}>
            {/* Snap: a flash on the squares it fills. */}
            <rect x={OX + minX * C} y={OY + minY * C} width={C * (Math.max(...c.cells.map(([x]) => x)) - minX + 1)} height={C * (Math.max(...c.cells.map(([, y]) => y)) - minY + 1)} rx="6" fill="#fff6d6" opacity="0">
              <animate attributeName="opacity" values="0;0;.8;0;0" keyTimes={`0;${f(t + MOVE)};${f(t + MOVE + 0.005)};${f(t + MOVE + 0.06)};1`} dur={DUR} repeatCount="indefinite" />
            </rect>
            <g transform={`translate(${sx} ${sy})`}>
              <animateTransform
                attributeName="transform"
                type="translate"
                values={`${sx} ${sy};${sx} ${sy};${lift};${home};${home};${sx} ${sy};${sx} ${sy}`}
                keyTimes={`0;${f(t)};${f(t + MOVE / 2)};${f(t + MOVE)};0.92;0.93;1`}
                dur={DUR}
                repeatCount="indefinite"
              />
              <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.88;0.92;0.95;1" dur={DUR} repeatCount="indefinite" />
              <Body c={c} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
