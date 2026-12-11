/** Card scene for Snapfit: a block carrying the right half of a cow slides over to the left half and the picture snaps. */
const S = 38, X0 = 35, Y0 = 50, DUR = "4.6s";
const x = (c: number) => X0 + c * S;
const y = (r: number) => Y0 + r * S;
// blank blocks: [row, col, w, h, top, side]
const BLANKS: [number, number, number, number, string, string][] = [
  [0, 4, 1, 1, "#8a7cf0", "#5a4cc4"],
  [2, 0, 2, 1, "#8a7cf0", "#5a4cc4"],
  [2, 4, 1, 1, "#8a7cf0", "#5a4cc4"],
  [0, 2, 1, 1, "#8a7cf0", "#5a4cc4"],
];

function Block({ c, r, w, h, top, side }: { c: number; r: number; w: number; h: number; top: string; side: string }) {
  return (
    <g>
      <rect x={x(c) + 2} y={y(r) + 5} width={w * S - 4} height={h * S - 4} rx="7" fill={side} />
      <rect x={x(c) + 2} y={y(r) + 2} width={w * S - 4} height={h * S - 4} rx="7" fill={top} />
      <rect x={x(c) + 5} y={y(r) + 4} width={w * S - 10} height={7} rx="3.5" fill="#fff" opacity="0.35" />
    </g>
  );
}

function Half({ c, right, top, side }: { c: number; right: boolean; top: string; side: string }) {
  return (
    <g>
      <Block c={c} r={0} w={1} h={2} top={top} side={side} />
      <svg x={x(c)} y={y(0)} width={S} height={S * 2} viewBox={`${right ? 192 : 0} 0 192 384`} preserveAspectRatio="none">
        <image href="/snapfit/art/farm-0.webp" width="384" height="384" />
      </svg>
    </g>
  );
}

export default function SnapfitPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sf-bg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8fd16a" />
          <stop offset="1" stopColor="#4f9e43" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#sf-bg)" />
      {/* tray with the target */}
      <rect x="108" y="6" width="44" height="38" rx="10" fill="#342c78" opacity="0.8" />
      <rect x="114" y="9" width="32" height="32" rx="8" fill="#4fb0ff">
        <animate attributeName="fill" values="#4fb0ff;#4fb0ff;#ffffff;#4fb0ff;#4fb0ff" keyTimes="0;0.68;0.72;0.95;1" dur={DUR} repeatCount="indefinite" />
      </rect>
      <image href="/snapfit/art/farm-0.webp" x="116" y="11" width="28" height="28" />
      {/* board */}
      <rect x={X0 - 9} y={Y0 - 8} width={5 * S + 18} height={3 * S + 18} rx="14" fill="#4a3fa6" />
      <rect x={X0 - 2} y={Y0 - 2} width={5 * S + 4} height={3 * S + 4} rx="8" fill="#2c2470" />
      {BLANKS.map(([r, c, w, h, top, side], k) => <Block key={k} c={c} r={r} w={w} h={h} top={top} side={side} />)}
      <g>
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.55;0.6;0.96;1" dur={DUR} repeatCount="indefinite" />
        <Half c={0} right={false} top="#4fb0ff" side="#2276d1" />
        <g>
          <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;${-2 * S} 0;${-2 * S} 0;0 0`} keyTimes="0;0.2;0.45;0.96;1" dur={DUR} repeatCount="indefinite" calcMode="spline" keySplines="0 0 1 1;0.4 0 0.2 1;0 0 1 1;0 0 1 1" />
          <Half c={3} right top="#4fb0ff" side="#2276d1" />
        </g>
      </g>
      {/* the snapped picture pops and flies to the tray */}
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.55;0.58;0.66;0.72;1" dur={DUR} repeatCount="indefinite" />
        <animateTransform attributeName="transform" type="translate" values={`0 0;0 0;0 0;${130 - x(1)} ${25 - y(1)}`} keyTimes="0;0.55;0.62;0.72" dur={DUR} repeatCount="indefinite" additive="sum" />
        <rect x={x(0)} y={y(0)} width={2 * S} height={2 * S} rx="10" fill="#fff" />
        <image href="/snapfit/art/farm-0.webp" x={x(0) + 3} y={y(0) + 3} width={2 * S - 6} height={2 * S - 6} />
      </g>
      {[[-30, -20], [30, -26], [0, 34], [-26, 26], [32, 18]].map(([dx, dy], k) => (
        <circle key={k} cx={x(1) + dx} cy={y(1) + dy} r="3" fill={k % 2 ? "#fde047" : "#ffffff"} opacity="0">
          <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.55;0.58;0.7;1" dur={DUR} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
}
