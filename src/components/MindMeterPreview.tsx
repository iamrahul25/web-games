/** Card scene for Mind Meter: the Lightning Reflex test. The brain waits on the dark red screen, it flashes green with
    a bolt, a finger taps it at once and the brain cheers. Then the screen goes back to waiting. */
const DUR = "4.6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

const FLIP = 0.36; // the screen turns green
const TAP = 0.45; // the finger lands
const CALM = 0.8; // back to waiting
const BOLT = { x: 164, y: 80 };
const TIP = { x: 190, y: 120 }; // where the finger lands
const AWAY = { x: 232, y: 240 };

const PINK_DARK = "#a8327c";
const FOLD = "#b13684";
const INK = "#1b1340";
const LOBES: [number, number, number][] = [[62, 68, 38], [100, 48, 40], [140, 66, 38], [160, 104, 30], [40, 106, 30], [72, 126, 36], [128, 126, 36], [100, 100, 44]];

/** The game's brain mascot, drawn in its own 200 by 190 box. */
function Lobes({ fill }: { fill: string }) {
  return <g fill={fill}>{LOBES.map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} />)}</g>;
}

function Sparkle({ x, y, s, fill }: { x: number; y: number; s: number; fill: string }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-8L2.4-2.4L8 0L2.4 2.4L0 8L-2.4 2.4L-8 0L-2.4-2.4Z" fill={fill} />;
}

export default function MindMeterPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="mm-wait" cx=".55" cy=".42" r=".75">
          <stop stopColor="#5a1838" />
          <stop offset="1" stopColor="#1a0a20" />
        </radialGradient>
        <radialGradient id="mm-go" cx=".55" cy=".42" r=".75">
          <stop stopColor="#5dffb1" />
          <stop offset="1" stopColor="#0fae6c" />
        </radialGradient>
        <radialGradient id="mm-brain" cx=".38" cy=".28" r=".85">
          <stop stopColor="#ffd3f0" />
          <stop offset=".55" stopColor="#ff83cf" />
          <stop offset="1" stopColor="#c13f90" />
        </radialGradient>
      </defs>

      {/* the test screen: wait for green */}
      <rect width="260" height="200" fill="url(#mm-wait)" />
      <rect width="260" height="200" fill="url(#mm-go)" opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${FLIP - 0.004};${FLIP};${CALM};${CALM + 0.05};1`} {...loop} />
      </rect>

      {/* the waiting dots */}
      <g transform={`translate(${BOLT.x - 26} ${BOLT.y})`}>
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${FLIP - 0.004};${FLIP};${CALM + 0.04};${CALM + 0.1};1`} {...loop} />
        {[0, 26, 52].map((x) => <circle key={x} cx={x} r="8" fill="#ff7aa2" opacity=".4" />)}
        <circle r="9.5" fill="#ff7aa2">
          <animateTransform attributeName="transform" type="translate" values="0 0;26 0;52 0;26 0" calcMode="discrete" dur=".92s" repeatCount="indefinite" />
        </circle>
      </g>

      {/* the bolt pops in, and gives under the tap */}
      <g transform={`translate(${BOLT.x} ${BOLT.y})`}>
        <g>
          <animateTransform
            attributeName="transform"
            type="scale"
            values="0;0;1.25;1;1;.86;1;1;0;0"
            keyTimes={`0;${FLIP};${FLIP + 0.04};${FLIP + 0.07};${TAP};${TAP + 0.02};${TAP + 0.05};${CALM};${CALM + 0.05};1`}
            calcMode="spline"
            keySplines="0 0 1 1;.2 .8 .4 1;.4 0 .6 1;0 0 1 1;.4 0 .6 1;.2 .8 .4 1;0 0 1 1;.5 0 1 1;0 0 1 1"
            {...loop}
          />
          <circle r="44" fill="#fff" opacity=".22" />
          <g transform="scale(1.9) translate(-24 -24)">
            <path d="M28 3 9 27h13l-4 18 21-26H26l2-16z" fill="#0b8f57" transform="translate(0 2)" />
            <path d="M28 3 9 27h13l-4 18 21-26H26l2-16z" fill="#fff" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
          </g>
        </g>
      </g>

      {/* a ring of light where the finger lands */}
      <g transform={`translate(${TIP.x} ${TIP.y})`}>
        <circle r="14" fill="none" stroke="#fff" strokeWidth="4" opacity="0">
          <animateTransform attributeName="transform" type="scale" values="0.4;0.4;2.6;2.6" keyTimes={`0;${TAP};${TAP + 0.12};1`} calcMode="spline" keySplines="0 0 1 1;.1 .7 .3 1;0 0 1 1" {...loop} />
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${TAP};${TAP + 0.005};${TAP + 0.12};1`} {...loop} />
        </circle>
      </g>

      {/* the brain watches, jumps at the flash and cheers after the tap */}
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values="0 0;0 0;0 -12;0 0;0 0;0 -8;0 0;0 -8;0 0;0 0"
          keyTimes={`0;${FLIP};${FLIP + 0.035};${FLIP + 0.08};${TAP + 0.03};${TAP + 0.08};${TAP + 0.13};${TAP + 0.18};${TAP + 0.23};1`}
          calcMode="spline"
          keySplines="0 0 1 1;.2 .8 .4 1;.6 0 .8 1;0 0 1 1;.2 .8 .4 1;.6 0 .8 1;.2 .8 .4 1;.6 0 .8 1;0 0 1 1"
          {...loop}
        />
        <g transform="translate(58 140) scale(.56) translate(-100 -100)">
          <g transform="translate(0 9)"><Lobes fill={PINK_DARK} /></g>
          <Lobes fill="url(#mm-brain)" />
          <path d="M100 14C92 40 108 58 98 78M50 50q14 4 16 18M146 46q-14 6-12 20M30 98q14-2 20 10M170 96q-14-2-20 10M62 142q6-12 20-10M138 142q-6-12-20-10" stroke={FOLD} strokeWidth="4" fill="none" strokeLinecap="round" opacity=".55" />
          <ellipse cx="66" cy="122" rx="10" ry="6" fill="#ff4fa3" opacity=".5" />
          <ellipse cx="134" cy="122" rx="10" ry="6" fill="#ff4fa3" opacity=".5" />
          {/* watching: eyes on the screen, wide at the flash */}
          <g>
            <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${TAP + 0.02};${TAP + 0.021};${CALM + 0.04};${CALM + 0.041};1`} {...loop} />
            <g transform="translate(100 98)">
              <g>
                <animateTransform attributeName="transform" type="scale" values="1;1;1.3;1.3;1;1" keyTimes={`0;${FLIP};${FLIP + 0.03};${TAP + 0.02};${TAP + 0.021};1`} {...loop} />
                <g transform="translate(-100 -98)">
                  {[82, 118].map((x) => (
                    <g key={x}>
                      <ellipse cx={x} cy="98" rx="14" ry="16" fill="#fff" />
                      <circle cx={x + 5} cy="99" r="7.5" fill={INK} />
                      <circle cx={x + 8} cy="95" r="2.6" fill="#fff" />
                    </g>
                  ))}
                </g>
              </g>
            </g>
            <path d="M90 128Q100 136 110 128" stroke="#5a1745" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          </g>
          {/* cheering: happy eyes and an open grin */}
          <g opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${TAP + 0.02};${TAP + 0.021};${CALM + 0.04};${CALM + 0.041};1`} {...loop} />
            <path d="M70 102Q82 86 94 102M106 102Q118 86 130 102" stroke={INK} strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M84 120H116Q114 142 100 142Q86 142 84 120Z" fill="#5a1745" />
            <path d="M91 134Q100 128 109 134Q105 142 100 142Q95 142 91 134Z" fill="#ff6fa8" />
          </g>
        </g>
      </g>

      {/* sparks of joy burst out around the brain */}
      <g transform="translate(58 128)">
        <g>
          <animateTransform
            attributeName="transform"
            type="scale"
            values="0;0;1.15;1;1;0;0"
            keyTimes={`0;${TAP + 0.03};${TAP + 0.09};${TAP + 0.13};${CALM - 0.04};${CALM};1`}
            calcMode="spline"
            keySplines="0 0 1 1;.2 .8 .4 1;.4 0 .6 1;0 0 1 1;.5 0 1 1;0 0 1 1"
            {...loop}
          />
          <Sparkle x={-46} y={-46} s={1.5} fill="#ffd166" />
          <Sparkle x={52} y={-50} s={1.2} fill="#5ce1ff" />
          <Sparkle x={-56} y={20} s={1} fill="#c9a6ff" />
          <Sparkle x={8} y={-66} s={0.9} fill="#ffd166" />
        </g>
      </g>

      {/* the finger darts in and taps */}
      <g transform={`translate(${AWAY.x} ${AWAY.y})`}>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`${AWAY.x} ${AWAY.y};${AWAY.x} ${AWAY.y};${TIP.x} ${TIP.y};${TIP.x + 1} ${TIP.y + 4};${TIP.x} ${TIP.y};${TIP.x} ${TIP.y};${AWAY.x} ${AWAY.y};${AWAY.x} ${AWAY.y}`}
          keyTimes={`0;${FLIP + 0.01};${TAP};${TAP + 0.02};${TAP + 0.05};0.56;0.68;1`}
          calcMode="spline"
          keySplines="0 0 1 1;.5 0 .9 .6;.4 0 .6 1;.4 0 .6 1;0 0 1 1;.4 0 .6 1;0 0 1 1"
          {...loop}
        />
        <g transform="scale(2.1) translate(-212 -176)">
          <path d="M206 206v-24a6 6 0 0 1 12 0v14l14 4c4 1 6 5 5 9l-3 13h-24z" fill="#ffe0c2" stroke="#7a4a2a" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M209.5 184v10" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
        </g>
      </g>
    </svg>
  );
}
