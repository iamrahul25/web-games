/** Card scene for Broadside: close up on the sea chart, where a cruiser burns from two hits. The sight locks on its
    bow, a shell drops in and bursts, and the cruiser goes dark and sinks. Then a fresh one fades in. */
const DUR = "5s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

const C = 46; // one square of the chart
const SHIP = { x: 45, y: 77 }; // the stern corner of the cruiser's three squares
const TARGET = { x: 160, y: 100 }; // the bow square
const START = { x: 68, y: 146 }; // where the sight starts hunting
const SHELL_FROM = { x: 232, y: -18 };
const HIT = 0.38; // the shell lands
const SINK = 0.55; // the cruiser is marked sunk
const GONE = 0.8; // it is under
const BACK = 0.88; // a new one starts to fade in

const WATER = "#0a2536";
const AMBER = "#ffb020";
const RED = "#ff4a3d";
const HULL = "#7a8794";
const HULL_DARK = "#29333d";
const EDGE = "#1b232b";

const r2 = (v: number) => Number(v.toFixed(2));
/** The game's cruiser hull, three squares long, bow to the right. */
const HULL_D = (() => {
  const L = 3 * C, t = C * 0.2, b = C - t, m = C / 2, x0 = C * 0.08, x1 = L - C * 0.05, bow = C * 1.1, sr = t;
  const p = [x0 + sr, t, x1 - bow, t, x1 - bow * 0.22, t, x1, m, x1 - bow * 0.22, b, x1 - bow, b, x0 + sr, b, x0, b, x0, b - sr, x0, t + sr, x0, t, x0 + sr, t].map(r2);
  return `M${p[0]} ${p[1]}L${p[2]} ${p[3]}Q${p[4]} ${p[5]} ${p[6]} ${p[7]}Q${p[8]} ${p[9]} ${p[10]} ${p[11]}L${p[12]} ${p[13]}Q${p[14]} ${p[15]} ${p[16]} ${p[17]}L${p[18]} ${p[19]}Q${p[20]} ${p[21]} ${p[22]} ${p[23]}Z`;
})();

function Turret({ x, dir }: { x: number; dir: 1 | -1 }) {
  return (
    <g transform={`translate(${x} ${C / 2}) scale(${dir} 1)`}>
      <path d="M0-2.6H18M0 2.6H18" stroke="#262e36" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M-7.5-7H1A7 7 0 0 1 1 7H-7.5Z" fill="#56626d" stroke={EDGE} strokeWidth="1" />
      <rect x="-6" y="-5.6" width="9" height="2.6" rx="1" fill="#fff" opacity=".18" />
    </g>
  );
}

/** A flat flame over a scorch mark, standing on the middle of a square. */
function Fire({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} ${C / 2 + 5})`}>
      <ellipse cy="-4" rx="12" ry="9" fill="#140c08" opacity=".7" />
      <path d="M0-21C7-12 11-6 11 0A11 11 0 0 1-11 0C-11-6-6-10-3-16C-1-11 1-10 0-21Z" fill="#ff5a24" />
      <path d="M0-13C4-8 7-4 7 0A7 7 0 0 1-7 0C-7-5-3-8 0-13Z" fill={AMBER} />
      <ellipse cx="1" cy="-1" rx="3" ry="4" fill="#fff1b0" />
    </g>
  );
}

const move = (a: { x: number; y: number }, b: { x: number; y: number }) => `${a.x} ${a.y};${a.x} ${a.y};${b.x} ${b.y};${b.x} ${b.y};${a.x} ${a.y};${a.x} ${a.y}`;

export default function BroadsidePreview() {
  const mid = { x: SHIP.x + (3 * C) / 2, y: SHIP.y + C / 2 };
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <pattern id="bs-grid" width={C} height={C} patternUnits="userSpaceOnUse" x={SHIP.x} y={SHIP.y}>
          <path d={`M0 0H${C}M0 0V${C}`} stroke="#96cdeb" strokeOpacity=".2" strokeWidth="2" fill="none" />
        </pattern>
      </defs>
      {/* zoomed in on the cruiser's row */}
      <g transform="translate(130 100) scale(1.32) translate(-114 -100)">
        <rect x="-20" y="-20" width="300" height="240" fill={WATER} />
        <path d="M30 36q5-4 10 0t10 0M176 170q5-4 10 0t10 0M178 34q5-4 10 0t10 0M34 166q5-4 10 0t10 0" fill="none" stroke="#2b5d78" strokeWidth="2" strokeLinecap="round" />
        <rect x="-20" y="-20" width="300" height="240" fill="url(#bs-grid)" />

        {/* earlier misses */}
        {[[68, 54], [206, 54], [160, 146]].map(([x, y]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
            <circle r="9" fill="#dfe9f0" opacity=".16" />
            <circle r="4.2" fill="#dfe9f0" />
          </g>
        ))}

        {/* a ring on the water as the cruiser goes down */}
        <g transform={`translate(${mid.x} ${mid.y})`}>
          <ellipse rx="62" ry="24" fill="none" stroke="#bfe6fa" strokeWidth="3" opacity="0">
            <animateTransform attributeName="transform" type="scale" values="0.8;0.8;1.3;1.3" keyTimes={`0;${SINK + 0.03};${GONE + 0.05};1`} calcMode="spline" keySplines="0 0 1 1;.2 .7 .4 1;0 0 1 1" {...loop} />
            <animate attributeName="opacity" values="0;0;.8;0;0" keyTimes={`0;${SINK + 0.03};${SINK + 0.06};${GONE + 0.05};1`} {...loop} />
          </ellipse>
        </g>

        {/* the cruiser: burning, then sunk, then a fresh one fades in */}
        <g transform={`translate(${mid.x} ${mid.y})`}>
          <g>
            <animateTransform attributeName="transform" type="scale" values="1;1;.78;.78;1;1" keyTimes={`0;${SINK + 0.04};${GONE};${BACK - 0.01};${BACK};1`} calcMode="spline" keySplines="0 0 1 1;.5 0 .8 1;0 0 1 1;0 0 1 1;0 0 1 1" {...loop} />
            <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${SINK + 0.06};${GONE};${BACK};0.97;1`} {...loop} />
            <g transform={`translate(${-(3 * C) / 2} ${-C / 2})`}>
              <path d={HULL_D} fill={HULL_DARK} transform="translate(2 4)" />
              <path d={HULL_D} fill={HULL} stroke={EDGE} strokeWidth="1.6" />
              <path d="M14 12.5H84" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".25" />
              <Turret x={25} dir={-1} />
              <ellipse cx="44" cy={C / 2} rx="6" ry="6.5" fill="#2b3239" />
              <ellipse cx="44" cy={C / 2} rx="3.2" ry="3.6" fill="#11161b" />
              <rect x="52" y="14" width="32" height="18" rx="2.5" fill="#97a4b0" stroke={EDGE} strokeWidth="1" />
              <rect x="57" y="18" width="15" height="10" rx="2" fill="#b4c0ca" />
              <Turret x={88} dir={1} />
              <g>
                <animate attributeName="opacity" values="1;.75;1;.85;1" dur=".625s" repeatCount="indefinite" />
                <Fire x={C / 2} />
                <Fire x={C * 1.5} />
              </g>
              <g transform={`translate(${C * 2.5} ${C / 2})`}>
                <g>
                  <animateTransform attributeName="transform" type="scale" values="0;0;1.45;1;1;0;0" keyTimes={`0;${HIT};${HIT + 0.04};${HIT + 0.08};${GONE};${GONE + 0.001};1`} calcMode="spline" keySplines="0 0 1 1;.2 .8 .4 1;.4 0 .6 1;0 0 1 1;0 0 1 1;0 0 1 1" {...loop} />
                  <g transform={`translate(${-C * 2.5} ${-C / 2})`}>
                    <Fire x={C * 2.5} />
                  </g>
                </g>
              </g>
              {/* marked sunk, as on the game board: darkened, with a red outline */}
              <path d={HULL_D} fill="#0a0c0e" fillOpacity=".55" stroke={RED} strokeWidth="2.6" opacity="0">
                <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${SINK};${SINK + 0.04};${GONE};${GONE + 0.001};1`} {...loop} />
              </path>
            </g>
          </g>
        </g>

        {/* the sight hunts across, locks on the bow, and lets go after the hit */}
        <g transform={`translate(${START.x} ${START.y})`}>
          <animateTransform attributeName="transform" type="translate" values={move(START, TARGET)} keyTimes={`0;0.06;0.22;${BACK - 0.02};${BACK - 0.01};1`} calcMode="spline" keySplines="0 0 1 1;.4 0 .2 1;0 0 1 1;0 0 1 1;0 0 1 1" {...loop} />
          <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${HIT};${HIT + 0.05};${BACK};0.96;1`} {...loop} />
          <rect x={-C / 2 + 2} y={-C / 2 + 2} width={C - 4} height={C - 4} fill={AMBER} opacity=".16" />
          <path d="M-21-11V-21H-11M11-21H21V-11M21 11V21H11M-11 21H-21V11" fill="none" stroke={AMBER} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle r="2.5" fill={AMBER} />
        </g>

        {/* the shell drops in from the top right */}
        <g opacity="0">
          <animateTransform attributeName="transform" type="translate" values={`${SHELL_FROM.x} ${SHELL_FROM.y};${SHELL_FROM.x} ${SHELL_FROM.y};${TARGET.x} ${TARGET.y};${TARGET.x} ${TARGET.y}`} keyTimes={`0;0.25;${HIT};1`} calcMode="spline" keySplines="0 0 1 1;.4 0 .9 .7;0 0 1 1" {...loop} />
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;0.25;0.26;${HIT};${HIT + 0.001};1`} {...loop} />
          <path d="M-5-2.5L20-36L4.5 3Z" fill="#ffe6a8" opacity=".45" />
          <circle r="7" fill="#3a2a1c" />
          <circle r="5.5" fill="#fff6dc" />
          <circle cx="-1.8" cy="-1.8" r="1.8" fill="#fff" />
        </g>

        {/* the burst on impact */}
        <g transform={`translate(${TARGET.x} ${TARGET.y})`}>
          <g opacity="0">
            <animateTransform attributeName="transform" type="scale" values="0;0;1.5;1.5" keyTimes={`0;${HIT};${HIT + 0.08};1`} calcMode="spline" keySplines="0 0 1 1;.1 .7 .3 1;0 0 1 1" {...loop} />
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${HIT};${HIT + 0.005};${HIT + 0.1};1`} {...loop} />
            <path d="M0-26L7-9L24-13L12 1L22 16L5 11L0 27L-6 11L-22 16L-11 1L-24-13L-7-9Z" fill="#ff7a2e" />
            <path d="M0-15L4-5L13-7L7 1L12 9L3 6L0 15L-3 6L-12 9L-7 1L-13-7L-4-5Z" fill="#ffd27a" />
            <circle r="5" fill="#fffbe8" />
          </g>
        </g>
      </g>
    </svg>
  );
}
