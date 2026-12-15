/** Card scene for Ludo: the die comes up three, the red pawn hops along the track and knocks the blue one off its square. */
const DUR = "6s";
const ROLL = 0.06, SHOWS = 0.2; // the die is thrown, and lies still
const HOPS = [0.26, 0.33, 0.4, 0.47]; // the red pawn leaves, and lands three times
const BACK = 0.9; // the scene starts over
const STEP = 46;
const loop = { dur: DUR, repeatCount: "indefinite" } as const;

const PAINT = {
  red: ["#ff929b", "#ee4157", "#b01c35"],
  green: ["#7fe3ac", "#23b16c", "#0b7541"],
  blue: ["#97c0ff", "#3a80f5", "#1b4bb0"],
};
type Colour = keyof typeof PAINT;
const MARKS: Record<Colour, string> = {
  red: "M0 9.6L-8.4 1A5.5 5.5 0 0 1 0 -6A5.5 5.5 0 0 1 8.4 1Z",
  green: "M-4.9 -5a4.9 4.9 0 1 0 9.8 0a4.9 4.9 0 1 0 -9.8 0ZM-9.9 2.4a4.9 4.9 0 1 0 9.8 0a4.9 4.9 0 1 0 -9.8 0ZM.1 2.4a4.9 4.9 0 1 0 9.8 0a4.9 4.9 0 1 0 -9.8 0ZM-1.5 0L-3 10.4H3L1.5 0Z",
  blue: "M0 -10.6L8 0L0 10.6L-8 0Z",
};
const STAR = "M0 -10L2.7 -3.7L9.5 -3.1L4.4 1.4L5.9 8.1L0 4.6L-5.9 8.1L-4.4 1.4L-9.5 -3.1L-2.7 -3.7Z";
const BODY = "M22 38C23 52 17 60 11 66C7 70 8 77 14 78.5C24 81 36 81 46 78.5C52 77 53 70 49 66C43 60 37 52 38 38Z";

/** A pawn that stands on (0, 0). */
function Pawn({ c }: { c: Colour }) {
  return (
    <g transform="translate(-21 -55) scale(.7)">
      <g fill="#fff" stroke="#fff" strokeWidth="6" strokeLinejoin="round"><path d={BODY} /><circle cx="30" cy="24" r="20" /></g>
      <path d={BODY} fill={`url(#ludo-cone-${c})`} />
      <circle cx="30" cy="24" r="20" fill={`url(#ludo-ball-${c})`} />
      <path d={MARKS[c]} transform="translate(30 25) scale(1.14)" fill="#fff" />
      <ellipse cx="22" cy="11.5" rx="7.5" ry="4" transform="rotate(-32 22 11.5)" fill="#fff" opacity=".55" />
    </g>
  );
}
const Shadow = () => <ellipse rx="17" ry="5" fill="#12142b" opacity=".28" />;
const cell = (i: number) => 8 + i * STEP;
const spline = (n: number) => Array.from({ length: n }, () => ".4 0 .6 1").join(";");

export default function LudoPreview() {
  const x = (i: number) => cell(i) + 21;
  const walk = [x(1), x(1), x(2), x(3), x(4), x(4), x(1)];
  const times = `0;${HOPS.join(";")};${BACK};1`;
  // up in the middle of each hop, down on each square
  const jumps: [number, number][] = HOPS.slice(1).flatMap((t, i) => [[(HOPS[i] + t) / 2, i === 2 ? -30 : -20], [t, 0]] as [number, number][]);
  const jumpTimes = `0;${HOPS[0]};${jumps.map(([t]) => t.toFixed(3)).join(";")};1`;
  const hit = HOPS[3];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        {Object.entries(PAINT).map(([c, [light, body, deep]]) => (
          <g key={c}>
            <radialGradient id={`ludo-ball-${c}`} cx=".36" cy=".28" r=".8"><stop offset="0" stopColor={light} /><stop offset=".5" stopColor={body} /><stop offset="1" stopColor={deep} /></radialGradient>
            <linearGradient id={`ludo-cone-${c}`} x1="0" x2="1"><stop offset="0" stopColor={body} /><stop offset=".3" stopColor={light} /><stop offset=".62" stopColor={body} /><stop offset="1" stopColor={deep} /></linearGradient>
          </g>
        ))}
      </defs>
      <rect width="260" height="200" fill="#cfd4e4" />
      {/* the corner of the green yard */}
      <rect x="-90" y="-120" width="236" height="206" rx="26" fill="#23b16c" />
      <rect x="-60" y="-92" width="178" height="150" rx="26" fill="#fff" />
      {[[16, 24], [82, 24]].map(([cx, cy]) => (
        <g key={cx} transform={`translate(${cx} ${cy})`}>
          <circle r="25" fill="#cfeedd" stroke="#86d3ab" strokeWidth="2" />
          <g transform="translate(0 15)"><Shadow /><Pawn c="green" /></g>
        </g>
      ))}
      {/* the track and the green home column */}
      {Array.from({ length: 6 }, (_, i) => (
        <g key={i}>
          <rect x={cell(i)} y="94" width="42" height="42" rx="8" fill="#fff" />
          <rect x={cell(i)} y="140" width="42" height="42" rx="8" fill={i ? "#23b16c" : "#fff"} />
          <rect x={cell(i)} y="186" width="42" height="42" rx="8" fill="#fff" />
        </g>
      ))}
      <path d={STAR} transform={`translate(${x(0)} 115) scale(1.25)`} fill="none" stroke="#a3a9bf" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M-5 -8L4 0L-5 8" transform={`translate(${x(0)} 161)`} fill="none" stroke="#23b16c" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />

      {/* the die */}
      <g transform="translate(200 46)">
        <ellipse cy="31" rx="25" ry="6" fill="#12142b" opacity=".22" />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -26;0 0;0 -7;0 0;0 0" keyTimes={`0;${ROLL};${ROLL + 0.05};${ROLL + 0.09};${ROLL + 0.115};${SHOWS - 0.005};1`} {...loop} />
          <g>
            <animateTransform attributeName="transform" type="rotate" values="-8;-8;352;352;-8" keyTimes={`0;${ROLL};${SHOWS};.999;1`} calcMode="spline" keySplines="0 0 1 1;.2 .6 .3 1;0 0 1 1;0 0 1 1" {...loop} />
            <rect x="-29" y="-29" width="58" height="58" rx="14" fill="#ced2e2" transform="translate(0 4)" />
            <rect x="-29" y="-29" width="58" height="58" rx="14" fill="#fff" />
            <g fill="#b01c35">
              {[[-1, -1], [1, 1]].map(([a, b]) => <circle key={a} cx={a * 15} cy={b * 15} r="6" />)}
              <circle r="6" />
              <g>
                {[[1, -1], [-1, 1]].map(([a, b]) => <circle key={a} cx={a * 15} cy={b * 15} r="6" />)}
                <animate attributeName="opacity" values="1;1;0;0;1" keyTimes={`0;${ROLL + 0.06};${ROLL + 0.07};.95;1`} {...loop} />
              </g>
            </g>
          </g>
        </g>
      </g>

      {/* the blue pawn is thrown off its square */}
      <g>
        <animateTransform attributeName="transform" type="translate" values={`${x(4)} 128;${x(4)} 128;${x(4) + 24} 60;${x(4) + 60} 240;${x(4) + 60} 240;${x(4)} 128;${x(4)} 128`} keyTimes={`0;${hit - 0.01};${hit + 0.05};${hit + 0.15};${BACK};${BACK + 0.001};1`} calcMode="spline" keySplines="0 0 1 1;.1 .6 .5 1;.5 0 .9 .6;0 0 1 1;0 0 1 1;0 0 1 1" {...loop} />
        <animate attributeName="opacity" values="1;1;0;1;1" keyTimes={`0;${hit + 0.15};${hit + 0.16};.96;1`} {...loop} />
        <Shadow />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;0;150;0;0" keyTimes={`0;${hit - 0.01};${hit + 0.15};${BACK};1`} {...loop} />
          <Pawn c="blue" />
        </g>
      </g>
      {/* the red pawn */}
      <g>
        <animateTransform attributeName="transform" type="translate" values={walk.map((w) => `${w} 128`).join(";")} keyTimes={times} calcMode="spline" keySplines={spline(6)} {...loop} />
        <Shadow />
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${jumps.map(([, y]) => `0 ${y}`).join(";")};0 0`} keyTimes={jumpTimes} {...loop} />
          <Pawn c="red" />
        </g>
      </g>
      {/* sparks */}
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.2, d = 36 + (i % 3) * 10, to = `${(x(4) + Math.cos(a) * d).toFixed(1)} ${(112 + Math.sin(a) * d).toFixed(1)}`;
        return (
          <g key={i} opacity="0">
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${hit - 0.005};${hit};${hit + 0.12};1`} {...loop} />
            <animateTransform attributeName="transform" type="translate" values={`${x(4)} 112;${x(4)} 112;${to};${to}`} keyTimes={`0;${hit};${hit + 0.12};1`} {...loop} />
            <path d={i % 2 ? MARKS.blue : MARKS.red} transform="scale(.5)" fill={i % 2 ? "#3a80f5" : "#ee4157"} />
          </g>
        );
      })}
    </svg>
  );
}
