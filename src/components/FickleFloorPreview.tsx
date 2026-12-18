/** Card scene for Fickle Floor: the radish runs for the door, the floor drops out from under it, it leaps clear, and the door scoots away. Then it starts over. */
const DUR = "5s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const BLOCK = "#26443a";
const EDGE = "#4c8068";
const DOOR = "#f2994a";
const HERO = "#ff5b3a";
const LEAF = "#4cc36b";
const G = 132; // top of the floor
const T = 52; // one block
const K = 1.35; // the game's units to the card's
const TRAP = 82; // left side of the column that drops
const HOME = 34, EDGE_X = 108, LAND = 160; // where the radish starts, takes off and lands
const DOOR_X = 212;
const BACK = 0.93; // everything is put back while the scene is faded out

/** Keyframes as [time, value, easing into this frame]. */
type Frame = [number, string | number, string?];
const IN = ".55 0 1 .45", OUT = "0 .55 .45 1", EASE = ".4 0 .4 1";
const keys = (f: Frame[]) => ({
  values: f.map((k) => k[1]).join(";"),
  keyTimes: f.map((k) => k[0]).join(";"),
  keySplines: f.slice(1).map((k) => k[2] ?? "0 0 1 1").join(";"),
  calcMode: "spline" as const,
});

const SPECKS = [[10, 18], [30, 34]];
function Block({ x, y, top }: { x: number; y: number; top?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={T + 0.5} height={T + 0.5} fill={BLOCK} />
      {top && (
        <>
          {SPECKS.map(([sx, sy], i) => (
            <rect key={i} x={Math.abs(sx + x * 3) % 40} y={sy} width="6" height="6" fill={EDGE} opacity=".2" />
          ))}
          <rect width={T + 0.5} height="8" fill={EDGE} />
          <rect y="8" width={T + 0.5} height="3" fill="#000" opacity=".14" />
        </>
      )}
    </g>
  );
}

function Cloud({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g fill="#fff" opacity=".6">
      <circle cx={x} cy={y} r={r} />
      <circle cx={x + r * 0.9} cy={y + r * 0.25} r={r * 0.7} />
      <circle cx={x - r * 0.85} cy={y + r * 0.3} r={r * 0.6} />
    </g>
  );
}

export default function FickleFloorPreview() {
  const cols = [-22, 30, 134, 186, 238];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ff-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#eaf8ec" />
          <stop offset="1" stopColor="#bfe8cb" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#ff-sky)" />
      <Cloud x={62} y={40} r={20} />
      <Cloud x={206} y={24} r={14} />

      {cols.map((x) => (
        <g key={x}>
          <Block x={x} y={G} top />
          <Block x={x} y={G + T} />
        </g>
      ))}

      <g>
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;0.88;0.92;0.95;1`} {...loop} />

        {/* the column that betrays you: a shiver, a lurch, then it drops */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            {...keys([[0, "0 0"], [0.24, "0 0"], [0.25, "2 0"], [0.26, "-2 0"], [0.27, "2 0"], [0.28, "0 0"], [0.3, "0 6"], [0.42, "0 150", IN], [BACK, "0 150"], [BACK + 0.001, "0 0"], [1, "0 0"]])}
            {...loop}
          />
          <Block x={TRAP} y={G} top />
          <Block x={TRAP} y={G + T} />
        </g>

        {/* the door, which has other plans */}
        <g transform={`translate(${DOOR_X} ${G})`}>
          <g>
            <animateTransform
              attributeName="transform"
              type="translate"
              {...keys([[0, "0 0"], [0.49, "0 0"], [0.56, "30 0", OUT], [0.6, "25 0", EASE], [BACK, "25 0"], [BACK + 0.001, "0 0"], [1, "0 0"]])}
              {...loop}
            />
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                {...keys([[0, 0], [0.49, 0], [0.52, -14, OUT], [0.57, 10, EASE], [0.61, -5, EASE], [0.64, 2, EASE], [0.67, 0, EASE], [1, 0]])}
                {...loop}
              />
              <g transform={`scale(${K})`}>
                <rect x="-17" y="-2.5" width="34" height="3" fill="#000" opacity=".15" />
                <path d="M-12 0V-34A14 14 0 0 1 16-34V0Z" fill="#c06a26" />
                <path d="M-14 0V-34A14 14 0 0 1 14-34V0Z" fill={DOOR} />
                <path d="M-9 0V-32A9 9 0 0 1 9-32V0Z" fill="#000" opacity=".22" />
                <path d="M-10-37A10 10 0 0 1-3-43.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" opacity=".5" />
                <circle cx="5" cy="-18" r="2.4" fill="#fff" />
              </g>
            </g>
          </g>
        </g>

        {/* a puff of dust where it lands */}
        <g transform={`translate(${LAND} ${G - 3})`}>
          <g fill="#fff" opacity="0">
            <animateTransform attributeName="transform" type="scale" values="0.2;0.2;1;1" keyTimes="0;0.44;0.52;1" {...loop} />
            <animate attributeName="opacity" values="0;0;.95;0;0" keyTimes="0;0.439;0.44;0.53;1" {...loop} />
            <circle cx="-22" r="8" />
            <circle cx="22" r="8" />
          </g>
        </g>

        {/* the radish: runs, rides the lurch, leaps, lands, then stamps at the runaway door */}
        <g transform={`translate(${HOME} 0)`}>
          <animateTransform
            attributeName="transform"
            type="translate"
            {...keys([[0, `${HOME} 0`], [0.06, `${HOME} 0`], [0.24, `${EDGE_X} 0`, EASE], [0.3, `${EDGE_X} 0`], [0.44, `${LAND} 0`], [BACK, `${LAND} 0`], [BACK + 0.001, `${HOME} 0`], [1, `${HOME} 0`]])}
            {...loop}
          />
          <g transform={`translate(0 ${G})`}>
            <animateTransform
              attributeName="transform"
              type="translate"
              {...keys([[0, `0 ${G}`], [0.28, `0 ${G}`], [0.3, `0 ${G + 6}`], [0.37, "0 68", OUT], [0.44, `0 ${G}`, IN], [0.68, `0 ${G}`], [0.72, `0 ${G - 16}`, OUT], [0.76, `0 ${G}`, IN], [1, `0 ${G}`]])}
              {...loop}
            />
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                {...keys([[0, 0], [0.06, 0], [0.09, -7], [0.12, 7], [0.15, -7], [0.18, 7], [0.21, -7], [0.24, 0], [0.3, 0], [0.36, 12], [0.44, 0], [0.5, 0], [0.53, -9, OUT], [0.6, 0, EASE], [1, 0]])}
                {...loop}
              />
              <g>
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  {...keys([[0, "1 1"], [0.28, "1 1"], [0.3, "1.2 .8"], [0.32, ".86 1.18"], [0.38, "1 1"], [0.44, "1 1"], [0.46, "1.3 .74"], [0.5, "1 1", EASE], [0.67, "1 1"], [0.68, "1.15 .85"], [0.7, ".9 1.12"], [0.74, "1 1"], [0.76, "1.22 .8"], [0.8, "1 1", EASE], [1, "1 1"]])}
                  {...loop}
                />
                <g transform={`scale(${K})`}>
                  <path d="M0-30Q1.5-38-1-42" stroke="#2f8f4a" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                  <ellipse cx="-6" cy="-42" rx="6.5" ry="3.4" fill={LEAF} transform="rotate(-29 -6 -42)" />
                  <ellipse cx="5" cy="-44" rx="6.5" ry="3.4" fill={LEAF} transform="rotate(34 5 -44)" />
                  <rect x="-14" y="-30" width="28" height="31.5" rx="11" fill="#c23a22" />
                  <rect x="-14" y="-32" width="28" height="32" rx="11" fill={HERO} />
                  <rect x="-10" y="-28" width="5" height="14" rx="2.5" fill="#fff" opacity=".35" />
                  <ellipse cx="-2" cy="-21" rx="3.8" ry="5" fill="#fff" />
                  <ellipse cx="8" cy="-21" rx="3.8" ry="5" fill="#fff" />
                  {/* eyes go down at the shiver, then follow the door */}
                  <g fill="#1b1b1b">
                    <animateTransform
                      attributeName="transform"
                      type="translate"
                      {...keys([[0, "0 0"], [0.25, "0 0"], [0.26, "-.6 2.4"], [0.3, "-.6 2.4"], [0.31, "0 -1"], [0.44, "0 0"], [0.5, "0 0"], [0.53, "1.2 -.6"], [0.7, "1.2 -.6"], [0.72, "0 0"], [1, "0 0"]])}
                      {...loop}
                    />
                    <ellipse cx="-.4" cy="-20" rx="1.9" ry="2.7" />
                    <ellipse cx="9.6" cy="-20" rx="1.9" ry="2.7" />
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
