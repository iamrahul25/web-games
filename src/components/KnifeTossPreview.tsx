/** Card scene for Knife Toss: a log turns once per loop with knives in its rim; a knife flies up from below and sticks.
    The new knife lives in the turning group from the moment it lands (at the angle that is then at the bottom), so it
    turns away with the log and fades just before the loop restarts. */
const DUR = "3s";
const CX = 130;
const CY = 84;
const R = 40;
const HIT = 0.32; // loop fraction when the thrown knife lands
const LANDED = 90 - HIT * 360; // the log's own angle that is at the bottom at that moment

function Knife({ angle }: { angle: number }) {
  // tip at the origin pointing along +y, then turned to face out of the log at `angle`
  return (
    <g transform={`translate(${CX} ${CY}) rotate(${angle - 90}) translate(0 ${R - 7})`}>
      <Blade />
    </g>
  );
}

function Blade() {
  return (
    <g>
      <rect x="-1.9" y="24" width="3.8" height="15" rx="1.6" fill="#a8703f" />
      <rect x="-4.2" y="21.6" width="8.4" height="3" rx="1.4" fill="#4e5262" />
      <polygon points="0,0 2.4,5 2.6,22 -2.8,22 -2.8,12 -1.8,5" fill="#eef1f8" />
      <polygon points="0.3,1 2.4,5 2.6,22 0.3,22" fill="#aab2c4" />
    </g>
  );
}

const STUCK = [10, 95, 160, 228, 300];

export default function KnifeTossPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="kt-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#262150" />
          <stop offset="0.6" stopColor="#6c4785" />
          <stop offset="1" stopColor="#ec9a82" />
        </linearGradient>
        <radialGradient id="kt-wood" cx="0.42" cy="0.42" r="0.6">
          <stop offset="0" stopColor="#f4c98c" />
          <stop offset="1" stopColor="#cf9558" />
        </radialGradient>
        <radialGradient id="kt-halo">
          <stop offset="0" stopColor="#ffd6aa" stopOpacity="0.45" />
          <stop offset="1" stopColor="#ffd6aa" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="url(#kt-sky)" />
      <g fill="#ffffff">
        <circle cx="30" cy="30" r="1.2" opacity="0.7" />
        <circle cx="214" cy="22" r="1" opacity="0.6" />
        <circle cx="236" cy="64" r="1.3" opacity="0.5" />
        <circle cx="52" cy="96" r="0.9" opacity="0.5" />
      </g>
      <path d="M0 176 Q 60 160 120 172 T 260 166 V200 H0 Z" fill="#30204a" opacity="0.9" />
      <circle cx={CX} cy={CY} r="92" fill="url(#kt-halo)" />

      <g>
        <animateTransform attributeName="transform" type="rotate" from={`0 ${CX} ${CY}`} to={`360 ${CX} ${CY}`} dur={DUR} repeatCount="indefinite" />
        {STUCK.map((a) => <Knife key={a} angle={a} />)}
        <g opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${HIT};${HIT + 0.001};0.9;1`} dur={DUR} repeatCount="indefinite" />
          <Knife angle={LANDED} />
        </g>
        {/* the log */}
        <circle cx={CX} cy={CY} r={R} fill="#5a3a22" />
        <circle cx={CX} cy={CY} r={R * 0.87} fill="url(#kt-wood)" />
        <g fill="none" stroke="#a8693a" strokeOpacity="0.45">
          <circle cx={CX} cy={CY} r="9" />
          <circle cx={CX} cy={CY} r="17" />
          <circle cx={CX} cy={CY} r="25" />
          <circle cx={CX} cy={CY} r="31" />
        </g>
        <path d={`M${CX + 3} ${CY - 2} L${CX + 14} ${CY - 15} L${CX + 20} ${CY - 18}`} stroke="#5a3418" strokeOpacity="0.5" strokeWidth="1.2" fill="none" />
        <polygon points={`${CX - 4},${CY - R - 9} ${CX + 2},${CY - R - 3} ${CX - 4},${CY - R + 4} ${CX - 10},${CY - R - 3}`} fill="#4fe0b4" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.8" />
      </g>
      {/* soft light over the log */}
      <circle cx={CX - 12} cy={CY - 14} r={R * 0.7} fill="#ffffff" opacity="0.08" />

      {/* the thrown knife */}
      <g>
        <animateTransform attributeName="transform" type="translate" values={`${CX} 196;${CX} 196;${CX} ${CY + R - 7}`} keyTimes={`0;${HIT - 0.06};${HIT}`} dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0" keyTimes={`0;${HIT};${HIT + 0.001};1`} dur={DUR} repeatCount="indefinite" />
        <Blade />
      </g>
      {/* impact ring */}
      <circle cx={CX} cy={CY + R} r="6" fill="none" stroke="#fff3df" strokeWidth="2" opacity="0">
        <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes={`0;${HIT};${HIT + 0.01};${HIT + 0.2};1`} dur={DUR} repeatCount="indefinite" />
        <animate attributeName="r" values="4;4;4;20;20" keyTimes={`0;${HIT};${HIT + 0.01};${HIT + 0.2};1`} dur={DUR} repeatCount="indefinite" />
      </circle>
    </svg>
  );
}
