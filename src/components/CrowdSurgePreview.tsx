/** Card scene for Crowd Surge: the mint crowd runs through the ×2 gate and doubles with a pop, then crashes into the red crowd coming out of the fort. Then it starts over. */
const DUR = "4.6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const YOU = "#2fe08b";
const FOE = "#ff4757";
const GOOD = "#26a4ff";
const BAD = "#ff3d6a";
const STONE = "#f1eefb";
const PASS = 0.3; // the crowd is in the gate
const CLASH = 0.68; // the two crowds meet
const BACK = 0.93; // everything is put back while the scene is faded out

/** The runway in perspective: where its middle is and how wide half of it is, at a given height on the card. */
const H = 46;
const r2 = (n: number) => Number(n.toFixed(2));
const mid = (y: number) => 150 + ((y - H) * 25) / 154;
const half = (y: number) => 26 + ((y - H) * 174) / 154;
/** Gate pieces are drawn 100 units to each side, so this is the gate at a height. */
const gate = (y: number) => ({ at: `${r2(mid(y))} ${y}`, s: r2(half(y) / 100) });
/** The middle of the left lane, where the crowds run. */
const lane = (y: number) => r2(mid(y) - half(y) / 2);
const CROWD_Y = 168, CROWD_S = 1.05;
const FOE_Y = 120;
/** The red runners are drawn a little larger than the distance would make them, so they read at the clash. */
const foeScale = (y: number) => r2((1.3 * CROWD_S * half(y)) / half(CROWD_Y));

/** Keyframes as [time, value, easing into this frame]. */
type Frame = [number, string | number, string?];
const IN = ".5 0 1 1", EASE = ".4 0 .4 1", OUT = "0 .5 .5 1";
const keys = (f: Frame[]) => ({
  values: f.map((k) => k[1]).join(";"),
  keyTimes: f.map((k) => k[0]).join(";"),
  keySplines: f.slice(1).map((k) => k[2] ?? "0 0 1 1").join(";"),
  calcMode: "spline" as const,
});

/** Feet of each runner, around the middle of its crowd. */
const CORE = [[-20, -10], [0, -12], [20, -10], [-30, 2], [-10, 0], [10, 0], [30, 2], [0, 12]];
const MORE_BACK = [[-36, -20], [-12, -24], [12, -24], [36, -20]];
const MORE_FRONT = [[-42, 12], [-20, 15], [20, 15], [42, 12]];
const FOES = [[-14, -10], [6, -12], [-24, 2], [-4, 0], [16, 0], [-12, 12], [8, 12]];

const Crowd = ({ at, id }: { at: number[][]; id: string }) => (
  <>
    {at.map(([x, y]) => (
      <use key={`${x} ${y}`} href={id} x={x} y={y} />
    ))}
  </>
);

/** A runner: a round body and a round head, a darker copy below for thickness. */
function Runner({ id, fill, dark }: { id: string; fill: string; dark: string }) {
  return (
    <g id={id}>
      <path d="M-8.5-9a8.5 8.5 0 0 1 17 0V-2a8.5 4.5 0 0 1-17 0ZM0-36a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17Z" fill={dark} transform="translate(0 2.5)" />
      <path d="M-8.5-9a8.5 8.5 0 0 1 17 0V-2a8.5 4.5 0 0 1-17 0ZM0-36a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17Z" fill={fill} />
      <ellipse cx="-3" cy="-31" rx="3" ry="1.9" fill="#fff" opacity=".7" />
    </g>
  );
}

/** "×2" and "−5", drawn as strokes: a dark outline, then white. */
const TIMES2 = "M-14-5L-4 5M-4-5L-14 5M2-6Q2-11 8-11Q14-11 14-5.5Q14-1 2 9H14";
const MINUS5 = "M-15 0H-5M14-11H3L2-1Q9-4 13 0Q16 4 13 8Q10 11 4 10Q1 9.5 0 8";
function Label({ d, x, ink }: { d: string; x: number; ink: string }) {
  return (
    <g transform={`translate(${x} -34) scale(1.15)`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={ink} strokeWidth="7" />
      <path d={d} stroke="#fff" strokeWidth="3.6" />
    </g>
  );
}

export default function CrowdSurgePreview() {
  const far = gate(64), near = gate(CROWD_Y + 5), gone = gate(215);
  const foeFrom = `${lane(60)} 60`, foeTo = `${lane(FOE_Y)} ${FOE_Y}`;
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="cs-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#3fb6ff" />
          <stop offset="1" stopColor="#bfeeff" />
        </linearGradient>
        <linearGradient id="cs-sea" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#39c6ff" />
          <stop offset="1" stopColor="#0f7fd1" />
        </linearGradient>
        <linearGradient id="cs-track" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#e4defd" />
          <stop offset="1" stopColor="#f5f2ff" />
        </linearGradient>
        <Runner id="cs-you" fill={YOU} dark="#14a865" />
        <Runner id="cs-foe" fill={FOE} dark="#b8243a" />
      </defs>

      <rect width="260" height={H + 2} fill="url(#cs-sky)" />
      <rect y={H} width="260" height={200 - H} fill="url(#cs-sea)" />
      <path d="M14 104q6-4 12 0t12 0M40 140q6-4 12 0t12 0M226 62q5-3 10 0t10 0M6 176q6-4 12 0t12 0" stroke="#e9fbff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".6" />
      {/* a palm island */}
      <ellipse cx="38" cy="76" rx="22" ry="5.5" fill="#ffe2a6" />
      <path d="M38 74q-2-12 3-22" stroke="#a8743f" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M41 52q-11-3-16 6M41 52q11-4 16 5M41 52q-5-9-14-10M41 52q6-9 15-8" stroke="#3ccf7a" strokeWidth="3.5" fill="none" strokeLinecap="round" />

      {/* the runway, with its curbs and the line down the middle */}
      <path d={`M${150 - 30} ${H}H${150 + 30}L384 200H-34Z`} fill="#9d8ff0" />
      <path d={`M${150 - 26} ${H}H${150 + 26}L375 200H-25Z`} fill="url(#cs-track)" />
      <path d={`M150 ${H}L175 200`} stroke="#d6cefb" strokeWidth="3" strokeDasharray="6 8">
        <animate attributeName="stroke-dashoffset" from="14" to="0" dur=".35s" repeatCount="indefinite" />
      </path>

      {/* the fort at the end of the runway */}
      <g fill={STONE}>
        <rect x="124" y="26" width="52" height="22" />
        <rect x="112" y="16" width="14" height="32" />
        <rect x="174" y="16" width="14" height="32" />
      </g>
      <path d="M140 48V40a10 10 0 0 1 20 0V48Z" fill="#2a3046" />
      <path d="M109 17l10-14 10 14ZM171 17l10-14 10 14Z" fill={FOE} />

      <g>
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.88;0.92;0.95;1" {...loop} />

        {/* the red crowd comes out of the fort and is knocked flat */}
        <g transform={`translate(${foeFrom})`}>
          <animateTransform attributeName="transform" type="translate" {...keys([[0, foeFrom], [0.36, foeFrom], [CLASH - 0.02, foeTo, IN], [BACK, foeTo], [BACK + 0.001, foeFrom], [1, foeFrom]])} {...loop} />
          <g transform={`scale(${foeScale(60)})`}>
            <animateTransform
              attributeName="transform"
              type="scale"
              {...keys([[0, foeScale(60)], [0.36, foeScale(60)], [CLASH - 0.02, foeScale(FOE_Y), IN], [CLASH + 0.01, r2(foeScale(FOE_Y) * 1.2)], [CLASH + 0.05, 0, IN], [BACK, 0], [BACK + 0.001, foeScale(60)], [1, foeScale(60)]])}
              {...loop}
            />
            <Crowd at={FOES} id="#cs-foe" />
          </g>
        </g>

        {/* the gate rushes in, the blue side flashes, then it is behind us */}
        <g transform={`translate(${far.at})`}>
          <animateTransform attributeName="transform" type="translate" {...keys([[0, far.at], [PASS, near.at, IN], [PASS + 0.06, gone.at], [BACK, gone.at], [BACK + 0.001, far.at], [1, far.at]])} {...loop} />
          <g transform={`scale(${far.s})`}>
            <animateTransform attributeName="transform" type="scale" {...keys([[0, far.s], [PASS, near.s, IN], [PASS + 0.06, gone.s], [BACK, gone.s], [BACK + 0.001, far.s], [1, far.s]])} {...loop} />
            <g>
              <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes={`0;${PASS};${PASS + 0.04};${BACK};${BACK + 0.001};1`} {...loop} />
              <rect x="-97" y="-60" width="94" height="60" fill={GOOD} opacity=".6" />
              <rect x="3" y="-60" width="94" height="60" fill={BAD} opacity=".55" />
              <rect x="-97" y="-60" width="94" height="60" fill="#fff" opacity="0">
                <animate attributeName="opacity" values="0;0;.85;0;0" keyTimes={`0;${PASS - 0.03};${PASS};${PASS + 0.03};1`} {...loop} />
              </rect>
              <Label d={TIMES2} x={-50} ink="#0b4f9c" />
              <Label d={MINUS5} x={50} ink="#9c0b34" />
              <g fill="#c9c3ef">
                <rect x="-101" y="-62" width="7" height="64" rx="3.5" />
                <rect x="-1.5" y="-62" width="7" height="64" rx="3.5" />
                <rect x="98" y="-62" width="7" height="64" rx="3.5" />
              </g>
              <g fill="#fff">
                <rect x="-103" y="-66" width="206" height="7" rx="3.5" />
                <rect x="-103.5" y="-64" width="7" height="64" rx="3.5" />
                <rect x="-3.5" y="-64" width="7" height="64" rx="3.5" />
                <rect x="96.5" y="-64" width="7" height="64" rx="3.5" />
              </g>
            </g>
          </g>
        </g>

        {/* your crowd: doubles at the gate, lunges at the clash and loses its front row */}
        <g transform={`translate(${lane(CROWD_Y)} ${CROWD_Y}) scale(${CROWD_S})`}>
          <g>
            <animateTransform attributeName="transform" type="translate" {...keys([[0, "0 0"], [CLASH - 0.04, "0 0"], [CLASH, "0 -9", OUT], [0.8, "0 0", EASE], [1, "0 0"]])} {...loop} />
            <g>
              <animateTransform attributeName="transform" type="translate" values="0 0;0 -2.5;0 0" dur=".32s" repeatCount="indefinite" />
              <g transform="scale(0)">
                <animateTransform attributeName="transform" type="scale" {...keys([[0, 0], [PASS, 0], [PASS + 0.04, 1.3, OUT], [PASS + 0.07, 1, EASE], [BACK, 1], [BACK + 0.001, 0], [1, 0]])} {...loop} />
                <Crowd at={MORE_BACK} id="#cs-you" />
              </g>
              <Crowd at={CORE} id="#cs-you" />
              <g transform="scale(0)">
                <animateTransform attributeName="transform" type="scale" {...keys([[0, 0], [PASS + 0.01, 0], [PASS + 0.05, 1.3, OUT], [PASS + 0.08, 1, EASE], [CLASH, 1], [CLASH + 0.05, 0, IN], [1, 0]])} {...loop} />
                <Crowd at={MORE_FRONT} id="#cs-you" />
              </g>
            </g>
          </g>
        </g>

        {/* a ring of light when the crowd doubles, and again at the clash */}
        <g transform={`translate(${lane(CROWD_Y)} ${CROWD_Y - 28})`}>
          <g transform="scale(0)">
            <animateTransform attributeName="transform" type="scale" values=".5;.5;1.1;1.1;.5;.5;1.1;1.1" keyTimes={`0;${PASS};${PASS + 0.09};${PASS + 0.1};${CLASH - 0.01};${CLASH};${CLASH + 0.09};1`} {...loop} />
            <animate attributeName="opacity" values="0;0;1;0;0;1;0;0" keyTimes={`0;${PASS - 0.001};${PASS};${PASS + 0.09};${CLASH - 0.001};${CLASH};${CLASH + 0.09};1`} {...loop} />
            <ellipse rx="70" ry="46" fill="none" stroke="#fff" strokeWidth="6" />
          </g>
        </g>
      </g>
    </svg>
  );
}
