/** Card scene for Water Sort: on a shelf of big tubes, the red tube lifts, tips over its neighbour and pours, the
 * neighbour fills to the top and gets corked with a bounce and a sparkle. Then the red fades back over. */
const DUR = "4.6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const R = 16; // tube radius
const H = 112; // mouth to bottom
const LAYER = 25;
const TUBE = `M${-R} 0 V${H - R} A${R} ${R} 0 0 0 ${R} ${H - R} V0`;
const SHELF = 184; // tube bottoms stand here
const MOUTH = SHELF - H;
const RED = "#e8384f";
const WALL = "#f4f3ef";

/** Where the pourer's lip (the pivot of its tilt) waits, and where it pours from. */
const REST = { x: 192 - R, y: MOUTH };
const POUR = { x: 138, y: 52 };
const TIP = -100;
const MOVE = { keyTimes: "0;0.08;0.26;0.34;0.6;0.76;1", calcMode: "spline", keySplines: "0 0 1 1;0.4 0 0.3 1;0.4 0 0.6 1;0 0 1 1;0.4 0 0.3 1;0 0 1 1" } as const;

/** Bottom-up colour layers; the lowest one runs into the rounded bottom. */
function Layers({ colors }: { colors: string[] }) {
  return (
    <g clipPath="url(#ws-tube)">
      {colors.map((c, i) => (
        <rect key={i} x={-R} y={H - (i + 1) * LAYER} width={2 * R} height={i ? LAYER : LAYER + R} fill={c} />
      ))}
    </g>
  );
}

/** The game's glass: a pale back, a thin grey wall, a rim at the mouth and two shine strips. */
function GlassBack() {
  return <path d={`${TUBE}Z`} fill="#fff" opacity="0.55" />;
}
function GlassFront() {
  return (
    <g>
      <path d={TUBE} fill="none" stroke="#28344e" strokeOpacity="0.32" strokeWidth="3" />
      <rect x={-R - 5} y="-3" width={2 * R + 10} height="6" rx="3" fill="#3c4a68" opacity="0.38" />
      <rect x={-R - 3} y="-2" width={2 * R + 6} height="2" rx="1" fill="#fff" opacity="0.8" />
      <path d={`M${-R * 0.55} ${R * 0.6}V${H - R * 1.2}`} stroke="#fff" strokeOpacity="0.75" strokeWidth="3.2" strokeLinecap="round" />
      <path d={`M${R * 0.58} ${R * 0.7}V${R * 1.9}`} stroke="#fff" strokeOpacity="0.5" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function Tube({ x, colors }: { x: number; colors: string[] }) {
  return (
    <g transform={`translate(${x} ${MOUTH})`}>
      <GlassBack />
      <Layers colors={colors} />
      <GlassFront />
    </g>
  );
}

export default function WaterSortPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <clipPath id="ws-tube">
          <path d={`${TUBE}Z`} />
        </clipPath>
      </defs>
      {/* the wall and the shelf, running off both sides */}
      <rect width="260" height="200" fill={WALL} />
      <rect y={SHELF + 8} width="260" height="12" fill="#e4e2da" />
      <rect y={SHELF - 2} width="260" height="10" fill="#fff" />
      <rect y={SHELF + 8} width="260" height="2" fill="#141e3c" opacity="0.08" />
      {[8, 68, 130, 192, 252].map((sx) => (
        <ellipse key={sx} cx={sx} cy={SHELF + 1} rx="19" ry="3" fill="#141e3c" opacity="0.14" />
      ))}

      <Tube x={8} colors={["#93d64f", "#f7862a", "#ff7eb6", "#93d64f"]} />
      <Tube x={68} colors={["#3359e6", "#f9d12a", "#1fc8b3", "#8e4bd8"]} />
      <Tube x={252} colors={["#4cc3ff", "#8e4bd8", "#f9d12a"]} />

      {/* target: the stream falls in behind its liquid, the red rises to the top, then the cork drops in */}
      <g transform={`translate(130 ${MOUTH})`}>
        <GlassBack />
      </g>
      <rect x={POUR.x - 2.5} y={POUR.y} width="5" height="0" rx="2.5" fill={RED}>
        <animate attributeName="height" values={`0;0;${H};${H};0;0`} keyTimes="0;0.3;0.34;0.56;0.6;1" {...loop} />
        <animate attributeName="y" values={`${POUR.y};${POUR.y};${POUR.y};${POUR.y + H};${POUR.y + H}`} keyTimes="0;0.3;0.56;0.6;1" {...loop} />
      </rect>
      <g transform={`translate(130 ${MOUTH})`}>
        <Layers colors={[RED, RED]} />
        <g clipPath="url(#ws-tube)">
          <rect x={-R} y={H - 2 * LAYER} width={2 * R} height={2 * LAYER + R} fill={RED}>
            <animate attributeName="y" values={`${H - 2 * LAYER};${H - 2 * LAYER};${H - 4 * LAYER};${H - 4 * LAYER};${H - 2 * LAYER}`} keyTimes="0;0.33;0.58;0.98;1" {...loop} />
            <animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.88;0.96;1" {...loop} />
          </rect>
        </g>
        {/* the finished tube glows in its colour */}
        <path d={TUBE} fill="none" stroke={RED} strokeWidth="6" strokeOpacity="0.45" opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.68;0.71;0.86;1" {...loop} />
        </path>
        <GlassFront />
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 -70;0 -70;0 0;0 -7;0 0;0 0" keyTimes="0;0.6;0.68;0.72;0.76;1" calcMode="spline" keySplines="0 0 1 1;0.5 0 1 1;0 0 0.4 1;0.6 0 1 1;0 0 1 1" {...loop} />
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.6;0.62;0.88;0.96;1" {...loop} />
          <rect x="-12" y="-5" width="24" height="14" rx="2" fill="#b97a42" />
          <rect x={-R - 1} y="-12" width={2 * R + 2} height="9" rx="3.5" fill="#d39a5e" />
          <rect x={-R + 2} y="-11" width={2 * R - 4} height="2" rx="1" fill="#fff" opacity="0.35" />
          <circle cx="-5" cy="-7" r="1" fill="#3c1e0a" opacity="0.35" />
          <circle cx="6" cy="-8" r="1" fill="#3c1e0a" opacity="0.35" />
        </g>
        <g transform="translate(0 -8)" opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.7;0.72;0.86;1" {...loop} />
          <animateTransform attributeName="transform" type="scale" values="0.5;0.5;1.2;1.2" keyTimes="0;0.7;0.86;1" additive="sum" {...loop} />
          {[[-30, -8], [28, -14], [-18, -30], [16, -32], [36, 8], [-38, 10]].map(([dx, dy], k) => (
            <path key={k} d={`M${dx} ${dy - 6}L${dx + 1.8} ${dy - 1.8}L${dx + 6} ${dy}L${dx + 1.8} ${dy + 1.8}L${dx} ${dy + 6}L${dx - 1.8} ${dy + 1.8}L${dx - 6} ${dy}L${dx - 1.8} ${dy - 1.8}Z`} fill={k % 2 ? "#ffd76a" : "#fff3b0"} />
          ))}
        </g>
      </g>

      {/* the pourer lifts, tips about its lip and empties; its liquid stays level with the world */}
      <g>
        <animateTransform attributeName="transform" type="translate" values={`${REST.x} ${REST.y};${REST.x} ${REST.y};${POUR.x} ${POUR.y};${POUR.x} ${POUR.y};${POUR.x} ${POUR.y};${REST.x} ${REST.y};${REST.x} ${REST.y}`} {...MOVE} {...loop} />
        <animateTransform attributeName="transform" type="rotate" additive="sum" values={`0;0;-65;${TIP};${TIP};0;0`} {...MOVE} {...loop} />
        <g transform={`translate(${R} 0)`}>
          <GlassBack />
          <g clipPath="url(#ws-tube)">
            <g>
              <animateTransform attributeName="transform" type="rotate" values={`0 ${-R} 0;0 ${-R} 0;65 ${-R} 0;${-TIP} ${-R} 0;${-TIP} ${-R} 0;0 ${-R} 0;0 ${-R} 0`} {...MOVE} {...loop} />
              <rect x="-220" y={H - 2 * LAYER} width="440" height="400" fill={RED}>
                <animate attributeName="y" values={`${H - 2 * LAYER};${H - 2 * LAYER};8;-18;1;200;200;${H - 2 * LAYER};${H - 2 * LAYER}`} keyTimes="0;0.08;0.26;0.34;0.58;0.59;0.86;0.87;1" {...loop} />
                <animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;0.86;0.87;0.98;1" {...loop} />
              </rect>
            </g>
          </g>
          <GlassFront />
        </g>
      </g>
    </svg>
  );
}
