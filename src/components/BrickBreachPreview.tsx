/** Card scene for Brick Breach: the ball goes through the gap in the grey wall, follows the channel to the yellow key and then smashes through the red bricks. */
const C = 8;
const COLS = 30, ROWS = 18;
const DUR = "6.5s";
const f = (n: number) => n.toFixed(3);
const px = (cx: number) => 10 + cx * C + C / 2;
const py = (cy: number) => 6 + cy * C + C / 2;
// The ball's route: launch from the paddle up through the gap in the grey wall, up the channel, down the
// diagonal and along the bar to the key brick; then it smashes a path through the red bricks.
const ROUTE: [number, number, number][] = [
  [130, 178, 0],
  [px(19.5), 178, 0.07],
  [px(19.5), 178, 0.1],
  [px(19.5), py(2), 0.22],
  [px(9.2), py(11.5), 0.36],
  [px(4), py(11.5), 0.44],
  [px(13), py(2.5), 0.62],
  [px(13), py(2.5), 1],
];
// Red bricks the ball smashes after the key: a diagonal from the key up to the top.
const SMASH: [number, number][] = [];
for (let i = 1; i <= 9; i++) {
  SMASH.push([4 + i, 11 - i], [4 + i, 12 - i]);
}

function inChannel(x: number, y: number) {
  // stem, diagonal and the bar of a "1"
  if (x >= 19 && x <= 20 && y >= 2) return true;
  if (y >= 11 && y <= 12 && x >= 5 && x <= 16) return true;
  const d = x - (19 - (y - 2) * 1.1);
  return y >= 2 && y <= 12 && d >= -0.6 && d <= 1.4;
}

export default function BrickBreachPreview() {
  const cells: { x: number; y: number; t: number }[] = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    let t = 2;
    if (x === 0 || x === COLS - 1 || y === 0 || y === ROWS - 1) t = 1;
    if (inChannel(x, y)) t = 0;
    else {
      let near = false;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inChannel(x + dx, y + dy)) near = true;
      if (near) t = 1;
    }
    if ((x === 4 || x === 17) && (y === 11 || y === 12)) t = 3;
    // a carved diagonal trail
    if (t === 2 && x > 21 && Math.abs((x - 22) - (14 - y)) < 1) t = 0;
    cells.push({ x, y, t });
  }
  const fill = ["", "#9599a8", "#c8364a", "#ffd23f"];
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#141722" />
      <g transform="translate(10 6)">
        {cells.filter((c) => c.t).map((c) => (
          <rect key={`${c.x}-${c.y}`} x={c.x * C + 1} y={c.y * C + 1} width={C - 2} height={C - 2} fill={fill[c.t]} />
        ))}
      </g>
      {/* The key bricks flash and break when the ball reaches them. */}
      {[11, 12].map((ky) => (
        <rect key={ky} x={10 + 4 * C} y={6 + ky * C} width={C} height={C} fill="#141722" opacity="0">
          <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.44;0.45;0.95;1" dur={DUR} repeatCount="indefinite" />
        </rect>
      ))}
      <circle cx={px(4)} cy={py(11.5)} r="4" fill="#ffd23f" opacity="0">
        <animate attributeName="r" values="4;4;22;22" keyTimes="0;0.44;0.5;1" dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="0;0;.9;0;0" keyTimes="0;0.44;0.445;0.5;1" dur={DUR} repeatCount="indefinite" />
      </circle>
      {/* Then every red brick the ball passes is smashed. */}
      {SMASH.map(([x, y]) => {
        const t = 0.44 + ((11.5 - y) / 9.5) * 0.18;
        return (
          <rect key={`${x}-${y}`} x={10 + x * C} y={6 + y * C} width={C} height={C} fill="#141722" opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${f(t)};${f(t + 0.005)};0.95;1`} dur={DUR} repeatCount="indefinite" />
          </rect>
        );
      })}
      <circle r="3.5" fill="#fff">
        <animate attributeName="cx" values={ROUTE.map((r) => r[0]).join(";")} keyTimes={ROUTE.map((r) => f(r[2])).join(";")} dur={DUR} repeatCount="indefinite" />
        <animate attributeName="cy" values={ROUTE.map((r) => r[1]).join(";")} keyTimes={ROUTE.map((r) => f(r[2])).join(";")} dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0;1" keyTimes="0;0.66;0.7;0.97;1" dur={DUR} repeatCount="indefinite" />
      </circle>
      {/* The paddle lines up under the gap, then launches. */}
      <path d="M-28 184h56" stroke="#ff7a45" strokeWidth="7" strokeLinecap="round">
        <animateTransform attributeName="transform" type="translate" values={`130 0;${px(19.5)} 0;${px(19.5)} 0;130 0;130 0`} keyTimes="0;0.07;0.5;0.62;1" calcMode="spline" keySplines="0 0 1 1;0 0 1 1;.4 0 .6 1;0 0 1 1" dur={DUR} repeatCount="indefinite" />
      </path>
    </svg>
  );
}
