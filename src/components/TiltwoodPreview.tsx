/** Card scene for Tiltwood: the wooden board tips, the steel marble rolls along the rails, skirts a hole and drops
    into the glowing cup. Then it starts over. */
const DUR = "5s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const WOOD = ["#f4d4a2", "#dcab70", "#b97f48"];
const RAIL = { top: "#e9bb83", side: "#a46c3a", edge: "#cf975c" };
const GLOW = "#ffd27a";
const CUP = [204, 164] as const;
const START = [38, 40] as const;
/** The marble's way: along the top, down past the hole, into the cup. */
const PATH = `M${START.join(" ")}L126 40Q160 40 160 74L160 102Q160 136 184 150L${CUP.join(" ")}`;
const IN = 0.1; // the marble sets off
const CUPPED = 0.62; // the marble is over the cup
const BACK = 0.86; // the marble is put back at the start, out of sight

/** A raised wooden rail, with its darker side showing below. */
function Rail({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y + 4} width={w} height={h} rx="4" fill={RAIL.side} />
      <rect x={x} y={y} width={w} height={h} rx="4" fill={RAIL.top} stroke={RAIL.edge} strokeWidth="1.5" />
      <path d={w > h ? `M${x + 5} ${y + 2.5}H${x + w - 5}` : `M${x + 2.5} ${y + 5}V${y + h - 5}`} stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".5" />
    </g>
  );
}

function Hole({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="23" fill="#7a4a20" opacity=".18" />
      <circle r="18" fill="#5b3518" />
      <circle cy="2" r="16" fill="#0c0705" />
    </g>
  );
}

export default function TiltwoodPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="tw-wood" x1="0" x2="1" y1="0" y2=".3">
          <stop offset="0" stopColor={WOOD[0]} />
          <stop offset=".55" stopColor="#ebc28c" />
          <stop offset="1" stopColor={WOOD[1]} />
        </linearGradient>
        <pattern id="tw-grain" width="34" height="200" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
          <path d="M6 0C12 60 2 130 8 200M22 0C27 70 17 140 24 200" stroke={WOOD[2]} strokeWidth="1.4" fill="none" opacity=".28" />
        </pattern>
        <linearGradient id="tw-lowx" x1="0" x2="1" y1="0" y2="0">
          <stop offset=".3" stopColor="#5a3412" stopOpacity="0" />
          <stop offset="1" stopColor="#5a3412" stopOpacity=".28" />
        </linearGradient>
        <linearGradient id="tw-lowy" x1="0" x2="0" y1="0" y2="1">
          <stop offset=".3" stopColor="#5a3412" stopOpacity="0" />
          <stop offset="1" stopColor="#5a3412" stopOpacity=".28" />
        </linearGradient>
        <radialGradient id="tw-steel" cx=".34" cy=".3" r=".75">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".25" stopColor="#d9dde3" />
          <stop offset=".65" stopColor="#8d939c" />
          <stop offset="1" stopColor="#4c5058" />
        </radialGradient>
      </defs>

      {/* the board leans one way, then the other, a little bigger than the card so its edges never show */}
      <g transform="translate(130 100)">
        <g>
          <animateTransform attributeName="transform" type="skewX" values="0;0;-2.5;-2.5;2.5;2.5;0;0" keyTimes={`0;0.04;0.14;0.3;0.42;${CUPPED};0.72;1`} calcMode="spline" keySplines="0 0 1 1;.4 0 .3 1;0 0 1 1;.4 0 .3 1;0 0 1 1;.4 0 .3 1;0 0 1 1" {...loop} />
          <g transform="scale(1.1) translate(-130 -100)">
            <rect x="-20" y="-20" width="300" height="240" fill="url(#tw-wood)" />
            <rect x="-20" y="-20" width="300" height="240" fill="url(#tw-grain)" />
            {/* the downhill side of the board darkens as it tips */}
            <rect x="-20" y="-20" width="300" height="240" fill="url(#tw-lowx)" opacity="0">
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.04;0.14;0.3;0.42;1" {...loop} />
            </rect>
            <rect x="-20" y="-20" width="300" height="240" fill="url(#tw-lowy)" opacity="0">
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;0.3;0.42;${CUPPED};0.72;1`} {...loop} />
            </rect>

            <Hole x={124} y={124} />
            <Hole x={218} y={108} />
            <Hole x={44} y={150} />
            <Hole x={252} y={24} />

            {/* the cup, lit from inside, and a ring of light when the marble drops in */}
            <g transform={`translate(${CUP.join(" ")})`}>
              <circle r="34" fill={GLOW} opacity=".22">
                <animate attributeName="opacity" values=".22;.4;.22" keyTimes="0;0.5;1" dur="1.25s" repeatCount="indefinite" />
              </circle>
              <circle r="25" fill={GLOW} opacity=".4" />
              <circle r="18" fill="#3a2410" stroke={GLOW} strokeWidth="4" />
              <circle cy="3" r="11" fill="#ffb648" opacity=".55" />
              <circle r="20" fill="none" stroke="#fff3c4" strokeWidth="5" opacity="0">
                <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${CUPPED + 0.03};${CUPPED + 0.04};${CUPPED + 0.18};1`} {...loop} />
                <animateTransform attributeName="transform" type="scale" values="1;1;2.1;2.1" keyTimes={`0;${CUPPED + 0.03};${CUPPED + 0.18};1`} calcMode="spline" keySplines="0 0 1 1;.2 .6 .4 1;0 0 1 1" {...loop} />
              </circle>
            </g>

            <Rail x={-20} y={70} w={128} h={11} />
            <Rail x={190} y={-20} w={11} h={92} />
            <Rail x={70} y={168} w={11} h={60} />
            <Rail x={232} y={140} w={60} h={11} />

            {/* the marble */}
            <g>
              <animateMotion path={PATH} keyPoints="0;0;1;1;0;0" keyTimes={`0;${IN};${CUPPED};${BACK};${BACK + 0.001};1`} calcMode="spline" keySplines="0 0 1 1;.45 0 .5 1;0 0 1 1;0 0 1 1;0 0 1 1" {...loop} />
              <g>
                <animateTransform attributeName="transform" type="scale" values="1;1;.5;.5;0;1.15;1;1" keyTimes={`0;${CUPPED};${CUPPED + 0.07};${BACK};${BACK + 0.02};0.95;0.98;1`} calcMode="spline" keySplines="0 0 1 1;.5 0 1 1;0 0 1 1;0 0 1 1;.3 0 .5 1;.4 0 .6 1;0 0 1 1" {...loop} />
                <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${CUPPED + 0.02};${CUPPED + 0.07};${BACK + 0.02};${BACK + 0.06};1`} {...loop} />
                <ellipse cx="4" cy="6" rx="15" ry="13" fill="#4a2a10" opacity=".3" />
                <circle r="15" fill="url(#tw-steel)" />
                <ellipse cx="-5" cy="-6" rx="5" ry="3" fill="#fff" opacity=".9" transform="rotate(-30 -5 -6)" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
