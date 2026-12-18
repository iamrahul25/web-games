/** Card scene for Knife Toss: close up on the spinning log, a knife shoots up from below, splits the gem on the rim
    and sticks with a jolt. The new knife turns away with the log and is gone before the loop starts over. */
const DUR = "5s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

const CX = 130;
const CY = 58;
const R = 88; // the log
const S = 0.66; // knife scale against the game's units
const EMBED = 11;
const READY = 164; // the tip of the waiting knife: blade up from the bottom edge, handle off the card
const STUCK = CY + R - EMBED; // the tip once it is in the rim
const TURN = 360; // one turn per loop: the new knife ends at the top, off the card, when it is taken away
const HIT = 0.5; // the thrown knife lands
const LANDED = Number((90 - HIT * TURN).toFixed(2)); // the log's own angle that is at the bottom at that moment
const OLD = [54, 133.2, -162];

const BARK = "#6a4126";
const BARK_DARK = "#3f2716";
const RING = "#a8693a";
const CRACK = "#5a3418";
const OUTLINE = "#1e1a30";
const BLADE = "M0 0L8 7L15 17V50H-15V25L-9.5 10Z";
const GEM =["#eafff9", "#7ff2d0", "#1fae8c", "#0c7a63"];

/** A knife from the game's Birch set, tip at the origin and pointing up. */
function KnifeArt() {
  return (
    <g id="kt-knife" transform={`scale(${S})`}>
      <rect x="-12" y="52" width="24" height="35" rx="7" fill="#b07a45" stroke={OUTLINE} strokeWidth="2.6" />
      <rect x="-7.5" y="57" width="6" height="25" rx="3" fill="#e3ae74" />
      <ellipse cy="90" rx="13" ry="6.5" fill="#4a4d5c" stroke={OUTLINE} strokeWidth="2.6" />
      <path d={BLADE} fill="#a3adc0" />
      <path d="M0 0L1 2V50H-15V25L-9.5 10Z" fill="#f6f8fc" />
      <path d={BLADE} fill="none" stroke={OUTLINE} strokeWidth="2.6" strokeLinejoin="round" />
      <rect x="-21" y="46.5" width="42" height="10" rx="4.5" fill="#4a4d5c" stroke={OUTLINE} strokeWidth="2.6" />
      <rect x="-17" y="48.5" width="34" height="2.4" rx="1.2" fill="#fff" opacity=".45" />
    </g>
  );
}

/** A knife standing out of the rim at the log's own angle `a`. */
const placed = (a: number) => `rotate(${a - 90}) translate(0 ${R - EMBED})`;

export default function KnifeTossPreview() {
  const gemAt = `rotate(${LANDED}) translate(${R + 16} 0) rotate(90) scale(1.55)`;
  const rim = CY + R + 14; // where the gem is split
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="kt-wood" cx=".42" cy=".4" r=".62">
          <stop stopColor="#f4c98c" />
          <stop offset="1" stopColor="#cf9558" />
        </radialGradient>
        <KnifeArt />
      </defs>
      <rect width="260" height="200" fill="#2a2350" />

      {/* the log jolts up when a knife goes in */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -8;0 0;0 0" keyTimes={`0;${HIT};${HIT + 0.025};${HIT + 0.12};1`} calcMode="spline" keySplines="0 0 1 1;0 .6 .4 1;.4 0 .6 1;0 0 1 1" {...loop} />
        <circle cx={CX + 3} cy={CY + 8} r={R} fill="#191233" />
        <g transform={`translate(${CX} ${CY})`}>
          <g>
            <animateTransform attributeName="transform" type="rotate" from="0" to={TURN} {...loop} />
            {OLD.map((a) => <use key={a} href="#kt-knife" transform={placed(a)} />)}
            <g transform={placed(LANDED)} opacity="0">
              <animate attributeName="opacity" values="0;1" keyTimes={`0;${HIT}`} calcMode="discrete" {...loop} />
              <g>
                <animateTransform attributeName="transform" type="rotate" values="0;0;7;-5;3;0;0" keyTimes={`0;${HIT};${HIT + 0.03};${HIT + 0.07};${HIT + 0.11};${HIT + 0.15};1`} {...loop} />
                <use href="#kt-knife" />
              </g>
            </g>

            {/* the log face: wood, growth rings, a few cracks and the bark */}
            <circle r={R} fill="url(#kt-wood)" />
            {[0.2, 0.36, 0.5, 0.63, 0.75].map((k, i) => (
              <circle key={k} r={Number((R * k).toFixed(2))} fill="none" stroke={RING} strokeWidth={i % 2 ? 1.4 : 2.2} opacity={i % 2 ? 0.35 : 0.5} />
            ))}
            <path transform="scale(.85)" d="M6 4Q30 14 52 8T88 18M-8 6Q-20 34-12 60M2-10Q10-40 4-70" fill="none" stroke={CRACK} strokeWidth="1.5" strokeLinecap="round" opacity=".45" />
            <ellipse rx="6" ry="4.5" fill={CRACK} opacity=".6" />
            <circle r={R * 0.935} fill="none" stroke={BARK} strokeWidth={R * 0.13} />
            <circle r={R * 0.94} fill="none" stroke={BARK_DARK} strokeWidth={R * 0.1} strokeDasharray="3 9" opacity=".7" />
            <circle r={R * 0.87} fill="none" stroke="#ffeed2" strokeWidth="2" opacity=".5" />
            <circle r={R - 1} fill="none" stroke="#2a180c" strokeWidth="2" opacity=".5" />

            {/* the gem waits on the rim exactly where the knife will land */}
            <g transform={gemAt} opacity="0">
              <animate attributeName="opacity" values="0;1;1;0;0" keyTimes={`0;0.06;${HIT - 0.005};${HIT};1`} {...loop} />
              <path d="M0-12L8.5-2L0 11L-8.5-2Z" fill={GEM[2]} />
              <path d="M0-12L8.5-2H0Z" fill={GEM[1]} />
              <path d="M0-12L-8.5-2H0Z" fill={GEM[0]} />
              <path d="M0-2H8.5L0 11Z" fill={GEM[3]} opacity=".7" />
            </g>
          </g>
        </g>
      </g>

      {/* the gem splits: shards and a ring of light */}
      <g transform={`translate(${CX} ${rim})`}>
        <g opacity="0">
          <animateTransform attributeName="transform" type="scale" values="0.3;0.3;1.8;1.8" keyTimes={`0;${HIT};${HIT + 0.12};1`} calcMode="spline" keySplines="0 0 1 1;.1 .7 .3 1;0 0 1 1" {...loop} />
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${HIT};${HIT + 0.005};${HIT + 0.1};1`} {...loop} />
          {[200, 240, 300, 340, 20, 160].map((a, i) => (
            <path key={a} transform={`rotate(${a}) translate(14 0) rotate(${i * 50}) scale(1.7)`} d="M0-5L4 1L-1 5L-4 0Z" fill={GEM[1 + (i % 2)]} />
          ))}
        </g>
        <circle r="12" fill="none" stroke="#fffbe8" strokeWidth="4" opacity="0">
          <animateTransform attributeName="transform" type="scale" values="0.4;0.4;2.4;2.4" keyTimes={`0;${HIT};${HIT + 0.1};1`} {...loop} />
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${HIT};${HIT + 0.005};${HIT + 0.1};1`} {...loop} />
        </circle>
      </g>

      {/* the thrown knife: rises into view, waits, dips, and shoots up into the log */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`${CX} 240;${CX} 240;${CX} ${READY};${CX} ${READY};${CX} ${READY + 8};${CX} ${STUCK};${CX} ${STUCK}`}
          keyTimes={`0;0.28;0.34;0.44;0.47;${HIT};1`}
          calcMode="spline"
          keySplines="0 0 1 1;.2 .8 .3 1;0 0 1 1;.3 0 .4 1;.6 0 1 1;0 0 1 1"
          {...loop}
        />
        <animate attributeName="opacity" values="1;0" keyTimes={`0;${HIT}`} calcMode="discrete" {...loop} />
        <path d="M-17 22V72M17 30V64" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0">
          <animate attributeName="opacity" values="0;.6;0" keyTimes={`0;0.47;${HIT}`} calcMode="discrete" {...loop} />
        </path>
        <use href="#kt-knife" />
      </g>
    </svg>
  );
}
