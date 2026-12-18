/** Card scene for Snapfit: on a full well of sockets, the block with the right half of the cow slides over to the left
 * half, the picture snaps whole with a pop and flies off to its tray. Then the halves fade back in. */
const DUR = "4.6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const S = 50; // one socket
const X0 = -20, Y0 = -12; // the grid runs off every edge
const x = (c: number) => X0 + c * S;
const y = (r: number) => Y0 + r * S;
const ART = "/snapfit/art/farm-0.webp";
const WELL = "#2c2470";
const BLANK = { top: "#8a7cf0", side: "#5a4cc4", rim: "#c4bcff" };
const COW = { top: "#4fb0ff", side: "#2276d1", rim: "#c6e5ff" };
/** The cow picture fills columns 1-2 of rows 1-2; its centre is where it pops. */
const CX = x(2), CY = y(2);

type Tone = typeof BLANK;

/** A chunky block as the game draws it: a darker side below, a light rim and the face a hair inside it. */
function Block({ c, r, w, h, tone, stud = true }: { c: number; r: number; w: number; h: number; tone: Tone; stud?: boolean }) {
  const X = x(c) + 2, Y = y(r) + 2, W = w * S - 4, H = h * S - 4;
  return (
    <g>
      <rect x={X} y={Y + 5} width={W} height={H} rx="8" fill={tone.side} />
      <rect x={X} y={Y} width={W} height={H} rx="8" fill={tone.rim} />
      <rect x={X + 1.5} y={Y + 1.5} width={W - 3} height={H - 3} rx="7" fill={tone.top} />
      {stud && (
        <g fill="#fff">
          {Array.from({ length: w * h }, (_, k) => (
            <rect key={k} x={x(c + (k % w)) + 11} y={y(r + Math.floor(k / w)) + 10} width="28" height="28" rx="7" opacity="0.35" />
          ))}
          <ellipse cx={x(c) + 19} cy={y(r) + 16} rx="4" ry="2.3" transform={`rotate(-28 ${x(c) + 19} ${y(r) + 16})`} opacity="0.55" />
        </g>
      )}
    </g>
  );
}

/** One half of the cow: a 1x2 blue block with its slice of the art on top. */
function Half({ c, right }: { c: number; right: boolean }) {
  return (
    <g>
      <Block c={c} r={1} w={1} h={2} tone={COW} stud={false} />
      <svg x={x(c) + 2} y={y(1) + 2} width={S - 4} height={2 * S - 4} viewBox={`${right ? 192 : 0} 0 192 384`} preserveAspectRatio="none">
        <image href={ART} width="384" height="384" />
      </svg>
    </g>
  );
}

function Wall({ c, r }: { c: number; r: number }) {
  return (
    <g>
      <rect x={x(c)} y={y(r)} width={S} height={S} rx="6" fill="#5e53c2" />
      <circle cx={x(c) + S / 2} cy={y(r) + S / 2} r="6" fill="#fff" opacity="0.08" />
    </g>
  );
}

export default function SnapfitPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        {/* two checkered sockets per row, as the game's well */}
        <pattern id="sf-sockets" x={X0} y={Y0} width={2 * S} height={2 * S} patternUnits="userSpaceOnUse">
          {[[0, 0, "#3a3188"], [S, 0, "#352c80"], [0, S, "#352c80"], [S, S, "#3a3188"]].map(([sx, sy, f], k) => (
            <g key={k}>
              <rect x={Number(sx) + 2.5} y={Number(sy) + 2.5} width={S - 5} height={S - 5} rx="7" fill={f as string} />
              <rect x={Number(sx) + 2.5} y={Number(sy) + 2.5} width={S - 5} height="6" rx="3" fill="#000" opacity="0.12" />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="260" height="200" fill={WELL} />
      <rect width="260" height="200" fill="url(#sf-sockets)" />
      <Wall c={0} r={0} />
      <Wall c={5} r={3} />
      {/* blank purple blocks around the picture */}
      <Block c={2} r={0} w={2} h={1} tone={BLANK} />
      <Block c={0} r={3} w={2} h={1} tone={BLANK} />
      <Block c={5} r={1} w={1} h={2} tone={BLANK} />
      <Block c={4} r={3} w={1} h={1} tone={BLANK} />

      {/* the two halves: the right one slides in and lands with a tiny overshoot */}
      <g>
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;0.47;0.48;0.82;0.92;1" {...loop} />
        <Half c={1} right={false} />
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${-2 * S - 3} 0;${-2 * S} 0;${-2 * S} 0;0 0;0 0`} keyTimes="0;0.16;0.4;0.45;0.6;0.62;1" calcMode="spline" keySplines="0 0 1 1;0.5 0 0.3 1;0.3 0 0.5 1;0 0 1 1;0 0 1 1;0 0 1 1" {...loop} />
          <Half c={4} right />
        </g>
      </g>

      {/* the snap: a ring of light, sparkles, and the whole picture pops then flies off to its tray */}
      <rect x="-50" y="-50" width="100" height="100" rx="12" fill="none" stroke="#fff" strokeWidth="4" opacity="0" transform={`translate(${CX} ${CY})`}>
        <animate attributeName="opacity" values="0;0;0.9;0;0" keyTimes="0;0.45;0.47;0.6;1" {...loop} />
        <animateTransform attributeName="transform" type="scale" values="1;1;1;1.35;1.35" keyTimes="0;0.45;0.47;0.6;1" additive="sum" {...loop} />
      </rect>
      <g transform={`translate(${CX} ${CY})`} opacity="0">
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.46;0.48;0.64;1" {...loop} />
        <animateTransform attributeName="transform" type="scale" values="0.6;0.6;1;1.25;1.25" keyTimes="0;0.46;0.48;0.64;1" additive="sum" {...loop} />
        {[[-64, -40], [62, -46], [-58, 50], [66, 38], [0, -70], [4, 70]].map(([dx, dy], k) => (
          <path key={k} d={`M${dx} ${dy - 6}L${dx + 2} ${dy - 2}L${dx + 6} ${dy}L${dx + 2} ${dy + 2}L${dx} ${dy + 6}L${dx - 2} ${dy + 2}L${dx - 6} ${dy}L${dx - 2} ${dy - 2}Z`} fill={k % 2 ? "#fde047" : "#fff"} />
        ))}
      </g>
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.47;0.48;0.7;0.76;1" {...loop} />
        <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;0 0;40 -170;40 -170`} keyTimes="0;0.47;0.6;0.76;1" calcMode="spline" keySplines="0 0 1 1;0 0 1 1;0.5 0 0.9 0.6;0 0 1 1" {...loop} />
        <g transform={`translate(${CX} ${CY})`}>
          <animateTransform attributeName="transform" type="scale" values="1;1;1.14;0.96;1;1;0.55;0.55" keyTimes="0;0.47;0.5;0.53;0.56;0.6;0.76;1" additive="sum" {...loop} />
          <rect x="-50" y="-46" width="100" height="100" rx="12" fill={COW.side} />
          <rect x="-50" y="-50" width="100" height="100" rx="12" fill="#fff" />
          <image href={ART} x="-47" y="-47" width="94" height="94" />
        </g>
      </g>
    </svg>
  );
}
