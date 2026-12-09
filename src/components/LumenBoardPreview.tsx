const DUR = "6s";
// A tap at TAP turns the junction tile a quarter turn clockwise; power then runs to the bulbs.
const TAP = 0.18, TURNED = 0.24, LIT = 0.42;

/** Card scene for Lumen Board: a tap turns the wrong wire tile into place, power flows from the plug and both bulbs light. */
export default function LumenBoardPreview() {
  const lit = "M70 140H130V60H190M130 100H200";
  const on = (v0: string, v1: string, at: number) => ({ values: `${v0};${v0};${v1};${v1};${v0}`, keyTimes: `0;${at};${at + 0.03};0.93;1` });
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="lbp-board" cx="0.3" cy="0.1" r="1.1">
          <stop offset="0" stopColor="#14614c" />
          <stop offset="0.6" stopColor="#0f4a3a" />
          <stop offset="1" stopColor="#0b3a2d" />
        </radialGradient>
        <radialGradient id="lbp-halo">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.95" />
          <stop offset="0.5" stopColor="#ffc94a" stopOpacity="0.4" />
          <stop offset="1" stopColor="#ffb02e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#lbp-board)" />
      <g fill="#2a8c6b" opacity="0.5">
        {Array.from({ length: 6 }, (_, y) => Array.from({ length: 7 }, (_, x) => <circle key={`${x}-${y}`} cx={30 + x * 34} cy={30 + y * 30} r="2" />))}
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Copper traces: unlit until the circuit is complete. */}
        <path d={`M200 140H230M60 60V100H90M230 60V100${lit}`} stroke="#7a4f2c" strokeWidth="14" />
        <path d={`M200 140H230M60 60V100H90M230 60V100${lit}`} stroke="#c98a55" strokeWidth="8" />
        {/* Power runs from the plug along the wires once the tile is turned. */}
        <g>
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${TURNED};${TURNED + 0.01};0.93;0.97;1`} dur={DUR} repeatCount="indefinite" />
          <path d={lit} stroke="#ffc94a" strokeWidth="24" opacity="0.28" pathLength={1} strokeDasharray="1 1">
            <animate attributeName="stroke-dashoffset" values="1;1;0;0" keyTimes={`0;${TURNED};${LIT};1`} dur={DUR} repeatCount="indefinite" />
          </path>
          <path d={lit} stroke="#ffd166" strokeWidth="9" pathLength={1} strokeDasharray="1 1">
            <animate attributeName="stroke-dashoffset" values="1;1;0;0" keyTimes={`0;${TURNED};${LIT};1`} dur={DUR} repeatCount="indefinite" />
          </path>
          <path d={lit} stroke="#fff3c4" strokeWidth="3" strokeDasharray="2 10" opacity="0">
            <animate attributeName="opacity" values="0;0;1;1" keyTimes={`0;${LIT};${LIT + 0.02};1`} dur={DUR} repeatCount="indefinite" />
            <animate attributeName="stroke-dashoffset" from="0" to="-12" dur="0.6s" repeatCount="indefinite" />
          </path>
        </g>
      </g>
      {/* The junction tile: it starts a quarter turn out, so power stops here; one tap turns it clockwise into place. */}
      <g transform="translate(130 100)">
        <rect x="-19" y="-19" width="38" height="38" rx="6" fill="#0f4a3a" stroke="#2a8c6b" strokeWidth="1.5" strokeDasharray="3 3" />
        <circle r="6" fill="#ffd166" opacity="0">
          <animate attributeName="r" values="6;6;26;26" keyTimes={`0;${TAP};${TAP + 0.07};1`} dur={DUR} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;0;.5;0;0" keyTimes={`0;${TAP};${TAP + 0.01};${TAP + 0.07};1`} dur={DUR} repeatCount="indefinite" />
        </circle>
        <g transform="rotate(-90)" fill="none" strokeLinecap="round">
          <animateTransform attributeName="transform" type="rotate" values="-90;-90;0;0;-90" keyTimes={`0;${TAP};${TURNED};0.95;1`} dur={DUR} repeatCount="indefinite" />
          <path d="M0 -19V19M0 0H19" stroke="#7a4f2c" strokeWidth="14" />
          <path d="M0 -19V19M0 0H19" stroke="#c98a55" strokeWidth="8">
            <animate attributeName="stroke" {...on("#c98a55", "#ffd166", TURNED)} dur={DUR} repeatCount="indefinite" />
          </path>
        </g>
      </g>
      <rect x="54" y="124" width="32" height="32" rx="8" fill="#13211c" stroke="#ffd166" strokeWidth="3" />
      <path d="M73 129 62 143h8l-3 10 12-15h-8z" fill="#ffd166" />
      {[
        [190, 60],
        [200, 100],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="34" fill="url(#lbp-halo)" opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${LIT};${LIT + 0.03};0.93;0.97;1`} dur={DUR} repeatCount="indefinite" />
            <animate attributeName="r" values="30;36;30" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx={x} cy={y - 3} r="13" fill="#0c2f25" stroke="#d8e4dc" strokeWidth="2">
            <animate attributeName="fill" {...on("#0c2f25", "#ffe27a", LIT)} dur={DUR} repeatCount="indefinite" />
            <animate attributeName="stroke" {...on("#d8e4dc", "#fff3c4", LIT)} dur={DUR} repeatCount="indefinite" />
          </circle>
          <rect x={x - 7} y={y + 9} width="14" height="9" rx="2" fill="#9aa39c" />
        </g>
      ))}
      <g>
        <circle cx="230" cy="57" r="13" fill="#0c2f25" stroke="#d8e4dc" strokeWidth="2" />
        <rect x="223" y="69" width="14" height="9" rx="2" fill="#9aa39c" />
      </g>
    </svg>
  );
}
