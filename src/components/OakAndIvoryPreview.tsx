/** Card scene for Oak & Ivory: two dice tumble onto a wooden backgammon board, then an ivory checker hops to a new point. */
const DUR = "5s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const W = 28; // width of one point
const X0 = 18; // left edge of the first point

/** One triangle of the board, pointing down from the top or up from the bottom. */
function Point({ i, top }: { i: number; top: boolean }) {
  const x = X0 + i * W;
  const light = (i + (top ? 0 : 1)) % 2 === 0;
  const d = top ? `M${x} 14H${x + W}L${x + W / 2} 92Z` : `M${x} 186H${x + W}L${x + W / 2} 108Z`;
  return <path d={d} fill={light ? "#e5b074" : "#9a3f18"} />;
}

function Checker({ ivory, x, y }: { ivory?: boolean; x: number; y: number }) {
  const [face, rim, ring] = ivory ? ["#f4ecdb", "#c8b995", "#d8ccb2"] : ["#2a2a2a", "#070707", "#444"];
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="2" r="12" fill={rim} />
      <circle r="12" fill={face} />
      <circle r="7.5" fill="none" stroke={ring} strokeWidth="1.6" />
    </g>
  );
}

function Die({ pips, x, delay }: { pips: [number, number][]; x: number; delay: number }) {
  const t = delay / 5;
  return (
    <g transform={`translate(${x} 100)`}>
      <animateTransform
        attributeName="transform"
        type="translate"
        values={`${x + 70} 60;${x + 70} 60;${x} 100;${x} 100`}
        keyTimes={`0;${t};${t + 0.12};1`}
        {...loop}
      />
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-160;-160;-8;-8" keyTimes={`0;${t};${t + 0.12};1`} {...loop} />
        <rect x="-13" y="-13" width="26" height="26" rx="6" fill="#fbf8f1" stroke="#c9bfaf" strokeWidth="1.5" />
        {pips.map(([a, b], k) => (
          <circle key={k} cx={a * 7} cy={b * 7} r="2.6" fill="#141414" />
        ))}
      </g>
    </g>
  );
}

export default function OakAndIvoryPreview() {
  const ivory: [number, number][] = [
    [0, 0], [0, 1], [3, 0], [3, 1], [3, 2], [7, 0],
  ];
  const ebony: [number, number][] = [
    [1, 0], [1, 1], [5, 0], [5, 1], [5, 2],
  ];
  // the hopping checker: from the bottom of point 7 to the bottom of point 4, over the middle
  const from = { x: X0 + 7 * W + W / 2, y: 174 - 22 };
  const to = { x: X0 + 4 * W + W / 2, y: 174 - 22 * 3 };
  const mid = { x: (from.x + to.x) / 2, y: 70 };
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#4a210d" />
      <rect x="10" y="8" width="240" height="184" rx="8" fill="#6b3118" />
      {Array.from({ length: 8 }, (_, i) => (
        <Point key={`t${i}`} i={i} top />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <Point key={`b${i}`} i={i} top={false} />
      ))}
      {ivory.map(([p, k]) => (
        <Checker key={`i${p}${k}`} ivory x={X0 + p * W + W / 2} y={174 - k * 22} />
      ))}
      {ebony.map(([p, k]) => (
        <Checker key={`e${p}${k}`} x={X0 + p * W + W / 2} y={26 + k * 22} />
      ))}
      <Die pips={[[-1, -1], [0, 0], [1, 1]]} x={176} delay={0.3} />
      <Die pips={[[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]]} x={212} delay={0.5} />
      <g>
        <animateTransform
          attributeName="transform"
          type="translate"
          values={`0 0;0 0;${mid.x - from.x} ${mid.y - from.y};${to.x - from.x} ${to.y - from.y};${to.x - from.x} ${to.y - from.y};0 0`}
          keyTimes="0;0.4;0.5;0.6;0.94;1"
          {...loop}
        />
        <Checker ivory x={from.x} y={from.y} />
      </g>
    </svg>
  );
}
