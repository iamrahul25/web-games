/** Card scene for Brick Breach: a wall of tiny bricks with a "1" shaped channel, yellow key bricks, the ball and the paddle. */
const C = 8;
const COLS = 30, ROWS = 18;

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
      <circle cx="168" cy="160" r="3.5" fill="#fff" />
      <circle cx="172" cy="166" r="2.5" fill="#fff" opacity=".35" />
      <path d="M140 184h56" stroke="#ff7a45" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
