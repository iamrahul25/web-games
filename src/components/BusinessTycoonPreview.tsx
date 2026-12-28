/** Card scene for Business Tycoon: the dice fall, Bunty hops along to Jaipur, and houses go up there. Then it starts over. */
const DUR = "5.2s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const SHUT = "0;0;1;1;0;0";

/** The squares along the bottom of the board, and Bunty's way over them. */
const TILE = { w: 74, gap: 4, y: 112 };
const at = (i: number) => 12 + i * (TILE.w + TILE.gap);
const FLOOR = 170;
const STOPS = [0, 1, 2].map((i) => at(i) + TILE.w / 2 - 22);
const HOP = [
  `${STOPS[0]} ${FLOOR}`,
  `${STOPS[0]} ${FLOOR}`,
  `${(STOPS[0] + STOPS[1]) / 2} ${FLOOR - 26}`,
  `${STOPS[1]} ${FLOOR}`,
  `${(STOPS[1] + STOPS[2]) / 2} ${FLOOR - 26}`,
  `${STOPS[2]} ${FLOOR}`,
  `${STOPS[2]} ${FLOOR}`,
  `${STOPS[0]} ${FLOOR}`,
  `${STOPS[0]} ${FLOOR}`,
].join(";");

function Die({ x, y, turn, spots, from }: { x: number; y: number; turn: number; spots: [number, number][]; from: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g>
        <animateTransform attributeName="transform" type="translate" values={`${from};0 0;0 0`} keyTimes="0;0.11;1" calcMode="spline" keySplines=".2 .8 .3 1;0 0 1 1" {...loop} />
        <g transform={`rotate(${turn})`}>
          <animateTransform attributeName="transform" type="rotate" values={`${turn - 300};${turn};${turn}`} keyTimes="0;0.13;1" calcMode="spline" keySplines=".2 .8 .3 1;0 0 1 1" {...loop} />
          <rect x="-17" y="-14" width="34" height="34" rx="8" fill="#d9a8bd" />
          <rect x="-17" y="-17" width="34" height="34" rx="8" fill="#fff" />
          {spots.map(([cx, cy]) => (
            <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="3.6" fill="#8c1648" />
          ))}
        </g>
      </g>
    </g>
  );
}

/** A house on the strip of the last square. It pops up once Bunty is there. */
function House({ x, start }: { x: number; start: number }) {
  return (
    <g transform={`translate(${x} ${TILE.y + 9})`}>
      <g transform="scale(0)">
        <animateTransform
          attributeName="transform"
          type="scale"
          values="0;0;1.35;1;1;0;0"
          keyTimes={`0;${start};${start + 0.035};${start + 0.06};0.93;0.96;1`}
          {...loop}
        />
        <path d="M0-12L11-2H8V8H-8V-2H-11Z" fill="#fff" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
        <path d="M0-12L11-2H8V8H-8V-2H-11Z" fill="#17803b" />
        <path d="M-2.500 1H2.500V8H-2.500Z" fill="#fff" />
      </g>
    </g>
  );
}

export default function BusinessTycoonPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#7d1244" />
      {/* the flower on the floor of the board */}
      <g transform="translate(130 46)" fill="none" stroke="#ffb21c">
        <circle r="86" strokeWidth="2" opacity="0.35" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} transform={`rotate(${i * 30})`} d="M0-38C16-50 15-68 0-80C-15-68-16-50 0-38Z" fill="#c2185b" stroke="none" opacity="0.55" />
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <circle key={i} cx="0" cy="-74" r="3" transform={`rotate(${i * 30 + 15})`} fill="#ffb21c" stroke="none" opacity="0.6" />
        ))}
      </g>
      <Die x={108} y={48} turn={-12} spots={[[0, 0]]} from="-150 -60" />
      <Die x={156} y={54} turn={16} spots={[[0, 0]]} from="-170 -70" />

      {/* Udaipur, Jodhpur and Jaipur: one region */}
      <rect y={TILE.y - 5} width="260" height="100" fill="#3f0822" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${at(i)} ${TILE.y})`}>
          <rect width={TILE.w} height="96" rx="6" fill="#fff" />
          <path d={`M0 18V6Q0 0 6 0H${TILE.w - 6}Q${TILE.w} 0 ${TILE.w} 6V18Z`} fill="#ee5d9f" />
        </g>
      ))}
      {/* a palace dome, a fort and the Palace of Winds */}
      <g transform={`translate(${at(0) + 13} ${TILE.y + 22})`}>
        <path d="M5 24H43V37H5Z" fill="#a92663" />
        <path d="M13 17H35V37H13ZM18 17Q18 8 24 5Q30 8 30 17Z" fill="#ee5d9f" />
        <path d="M2 41q5-4 10 0t10 0t10 0t10 0" fill="none" stroke="#ffbfdb" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g transform={`translate(${at(1) + 13} ${TILE.y + 22})`}>
        <path d="M1 43L9 28H40L47 43Z" fill="#ffbfdb" />
        <path d="M8 31V13H11V16H14V13H17V16H20V9H23V12H26V9H29V16H32V13H35V16H38V13H41V31Z" fill="#ee5d9f" />
        <path d="M21 31V24a3.500 3.500 0 0 1 7 0V31Z" fill="#a92663" />
      </g>
      <g transform={`translate(${at(2) + 13} ${TILE.y + 22})`}>
        <path d="M4 43V28Q6.500 24 9 28V21Q12 16.500 14.500 21V14Q17.500 9 19.500 14V9Q24 2 28.500 9V14Q30.500 9 33.500 14V21Q36 16.500 39 21V28Q41.500 24 44 28V43Z" fill="#ee5d9f" />
        <path d="M4 33H44V35H4ZM9 25H39V27H9ZM21.500 24V17a2.500 2.500 0 0 1 5 0V24Z" fill="#a92663" />
      </g>
      {/* the last square lights up */}
      <rect x={at(2)} y={TILE.y} width={TILE.w} height="96" rx="6" fill="none" stroke="#ffc531" strokeWidth="5" opacity="0">
        <animate attributeName="opacity" values={SHUT} keyTimes="0;0.43;0.46;0.92;0.95;1" {...loop} />
      </rect>
      <House x={at(2) + 15} start={0.52} />
      <House x={at(2) + 37} start={0.6} />
      <House x={at(2) + 59} start={0.68} />

      <g>
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.91;0.94;0.96;1" {...loop} />
        <g transform={`translate(${STOPS[0]} ${FLOOR})`}>
          <animateTransform attributeName="transform" type="translate" values={HOP} keyTimes="0;0.18;0.24;0.3;0.37;0.43;0.945;0.95;1" {...loop} />
          {/* the same face as in public/business-tycoon/art.js */}
          <g transform="translate(-1 -20) scale(.72)">
            <circle cx="32" cy="32" r="34" fill="#fff" />
            <circle cx="32" cy="32" r="30" fill="#1f7fe0" />
            <path d="M10 52Q14 48 32 48T54 52A30 30 0 0 1 10 52Z" fill="#f6efe2" />
            <path d="M16 32H48V38Q46 54 32 55T16 38Z" fill="#33211b" />
            <path d="M19 28H45V36Q44 42 38 41Q32 38 26 41Q20 42 19 36Z" fill="#d89a66" />
            <path d="M12 30Q9 8 32 7T52 30Q44 21 32 21T12 30Z" fill="#ffb21c" />
            <path d="M14 26Q22 12 40 8Q50 12 52 24Q42 15 14 26Z" fill="#e08a00" />
            <path d="M32 21L27.500 13Q32 9 36.500 13Z" fill="#fff1c4" />
            <g fill="#2a1d33">
              <ellipse cx="24.500" cy="31" rx="2.900" ry="3.700" />
              <ellipse cx="39.500" cy="31" rx="2.900" ry="3.700" />
            </g>
            <path d="M32 38Q25 36 22 40Q28 43 32 40.500Q36 43 42 40Q39 36 32 38Z" fill="#33211b" />
            <path d="M27 45Q32 49.500 37 45" fill="none" stroke="#f3b38a" strokeWidth="2.300" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}
