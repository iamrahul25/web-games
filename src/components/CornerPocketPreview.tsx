/** Card scene for Corner Pocket: the cue strikes, the cue ball stops dead and the 8 ball drops into the corner. Then it starts over. */
const DUR = "5s";
const HIT = 0.36; // the tip meets the cue ball
const KNOCK = 0.44; // the cue ball meets the 8
const DROP = 0.62; // the 8 is at the pocket
const BACK = 0.94; // the scene starts over
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

const CUE = [58, 152] as const;
const GHOST = [112.9, 118.5] as const; // where the cue ball touches the 8
const EIGHT = [140, 98] as const;
const POCKET = [224, 34.5] as const;
const ANGLE = (Math.atan2(GHOST[1] - CUE[1], GHOST[0] - CUE[0]) * 180) / Math.PI;
const by = (a: readonly [number, number], b: readonly [number, number]) => `${(b[0] - a[0]).toFixed(1)} ${(b[1] - a[1]).toFixed(1)}`;

/** The light on a ball and its round shading, over whatever it is painted with. */
function Shine() {
  return (
    <>
      <circle r="17" fill="url(#cp-round)" />
      <ellipse cx="-5" cy="-7.5" rx="5.5" ry="3.2" fill="#fff" opacity=".85" transform="rotate(-28 -5 -7.5)" />
    </>
  );
}
const Shadow = () => <ellipse cx="3" cy="5" rx="19" ry="18" fill="url(#cp-shade)" />;

export default function CornerPocketPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="cp-cloth" cx=".42" cy=".55" r=".75">
          <stop stopColor="#25a866" />
          <stop offset=".55" stopColor="#137a48" />
          <stop offset="1" stopColor="#084a27" />
        </radialGradient>
        <linearGradient id="cp-wood" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#9a5628" />
          <stop offset=".5" stopColor="#6f3817" />
          <stop offset="1" stopColor="#4a220d" />
        </linearGradient>
        <linearGradient id="cp-stick" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#b98748" />
          <stop offset=".35" stopColor="#fff0cf" />
          <stop offset="1" stopColor="#a06c30" />
        </linearGradient>
        <radialGradient id="cp-round" cx=".36" cy=".28" r=".78">
          <stop stopColor="#fff" stopOpacity=".28" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".62" />
        </radialGradient>
        <radialGradient id="cp-shade">
          <stop offset=".5" stopColor="#02190c" stopOpacity=".6" />
          <stop offset="1" stopColor="#02190c" stopOpacity="0" />
        </radialGradient>
        <clipPath id="cp-ball"><circle r="17" /></clipPath>
      </defs>

      <rect width="260" height="200" fill="url(#cp-wood)" />
      <rect x="-20" y="22" width="258" height="200" fill="#063a1f" />
      <path d="M-20 22H204L212 36H-20Z" fill="#2fb974" />
      <path d="M238 54V220H224V62Z" fill="#23a163" />
      <rect x="-20" y="36" width="244" height="200" fill="url(#cp-cloth)" />
      <circle cx="227" cy="32" r="24" fill="#3a2a22" />
      <circle cx="227" cy="32" r="20.5" fill="#060403" />
      {[40, 96, 152].map((x) => <path key={x} d={`M${x} 5l3 6-3 6-3-6z`} fill="#f2ece0" />)}
      {[104, 160].map((y) => <path key={y} d={`M243 ${y}l6-3 6 3-6 3z`} fill="#f2ece0" />)}

      {/* two balls that only watch */}
      <g transform="translate(62 72)">
        <Shadow />
        <g clipPath="url(#cp-ball)"><circle r="17" fill="#f4efe0" /><rect x="-17" y="-9" width="34" height="18" fill="#f2b50f" transform="rotate(24)" /></g>
        <circle r="7" fill="#f8f4e8" /><text y="3.6" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="Arial, sans-serif" fill="#111">9</text>
        <Shine />
      </g>
      <g transform="translate(186 152)">
        <Shadow />
        <circle r="17" fill="#d8281f" /><circle cx="2" cy="1" r="7" fill="#f8f4e8" />
        <text x="2" y="4.6" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="Arial, sans-serif" fill="#111">3</text>
        <Shine />
      </g>

      {/* the line of the shot, while the player aims */}
      <g stroke="#fff" strokeLinecap="round" fill="none">
        <path d={`M${CUE.join(" ")}L${GHOST.join(" ")}M${EIGHT.join(" ")}L${POCKET.join(" ")}`} strokeWidth="1.8" strokeDasharray="1 6" />
        <circle cx={GHOST[0]} cy={GHOST[1]} r="16" strokeWidth="1.4" />
        <animate attributeName="opacity" values=".9;.9;0;0;.9" keyTimes={`0;${HIT - 0.02};${HIT};0.97;1`} {...loop} />
      </g>

      {/* the 8 ball rolls off and drops */}
      <g transform={`translate(${EIGHT.join(" ")})`}>
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${by(EIGHT, POCKET)};${by(EIGHT, POCKET)};0 0;0 0`} keyTimes={`0;${KNOCK};${DROP};${BACK};${BACK + 0.001};1`} {...loop} />
          <g>
            <animateTransform attributeName="transform" type="scale" values="1;1;.55;.55;1;1" keyTimes={`0;${DROP - 0.01};${DROP + 0.05};${BACK};${BACK + 0.001};1`} {...loop} />
            <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${DROP};${DROP + 0.05};${BACK};0.97;1`} {...loop} />
            <Shadow />
            <circle r="17" fill="#1a1a1e" />
            <g clipPath="url(#cp-ball)">
              <g>
                <animateTransform attributeName="transform" type="translate" values="0 0;0 0;27 -20;0 0;0 0" keyTimes={`0;${KNOCK};${DROP};${BACK};1`} {...loop} />
                <circle r="8" fill="#f8f4e8" /><text y="4.4" textAnchor="middle" fontSize="12.5" fontWeight="700" fontFamily="Arial, sans-serif" fill="#111">8</text>
              </g>
            </g>
            <Shine />
          </g>
        </g>
      </g>

      {/* the cue ball runs to the 8 and stays there */}
      <g transform={`translate(${CUE.join(" ")})`}>
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${by(CUE, GHOST)};${by(CUE, GHOST)};0 0;0 0`} keyTimes={`0;${HIT};${KNOCK};${BACK - 0.06};${BACK};1`} {...loop} />
          <Shadow />
          <circle r="17" fill="#f6f1e3" /><circle cx="5" cy="4" r="2.3" fill="#d8281f" />
          <Shine />
        </g>
      </g>

      {/* the cue draws back twice and strikes */}
      <g transform={`translate(${CUE.join(" ")}) rotate(${ANGLE.toFixed(2)})`}>
        <g>
          <animateTransform attributeName="transform" type="translate" values="-3 0;-16 0;-4 0;-30 0;3 0;3 0;-3 0;-3 0" keyTimes={`0;.1;.18;.31;${HIT};.4;${BACK};1`} {...loop} />
          <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${HIT + 0.04};${HIT + 0.12};${BACK};0.98;1`} {...loop} />
          <path d="M-18 -2.6L-190 -5V5L-18 2.6Z" fill="url(#cp-stick)" />
          <rect x="-24" y="-2.8" width="5" height="5.6" fill="#f5f0e4" />
          <rect x="-19.5" y="-2.6" width="2.5" height="5.2" rx="1" fill="#3f8fc4" />
        </g>
      </g>
    </svg>
  );
}
