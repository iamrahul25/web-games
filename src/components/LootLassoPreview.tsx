/** Card scene for Loot Lasso: the rope digs a loop through the dirt around two gems, steering past a rock, then cinches and hauls them up into the hole with a sparkle. */
const DUR = "5s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const INK = "#2b1608";
const ROPE_DARK = "#3a200e";
const ROPE = "#c48c48";
const HOLE = { x: 130, y: 22 };
// the loop: from the hole down the left, around the blue gem, over the rock, around the green gem, back up
const LOOP = "M130 22C104 34 38 56 38 104C38 148 76 160 104 150C122 143 118 122 132 120C146 118 142 142 160 152C190 166 230 148 228 104C226 60 158 38 130 22";
const DRAW = { keyTimes: "0;0.03;0.45;1", keySplines: "0 0 1 1;0.45 0 0.55 1;0 0 1 1" };

type Pt = [number, number];
const ring = (n: number, r: number, rot: number, cy = 50): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * Math.PI * 2;
    return [Number((50 + Math.cos(a) * r).toFixed(2)), Number((cy + Math.sin(a) * r).toFixed(2))];
  });
const HEX: Pt[] = [[50, 5], [89, 27], [89, 73], [50, 95], [11, 73], [11, 27]];

/** The game's gems: an outline, facets lit from the top-left, and a bright table in the middle. */
const GEMS = [
  { id: "ll-gb", x: 80, y: 104, outer: HEX, inner: HEX.map(([x, y]): Pt => [50 + (x - 50) / 2, 47 + (y - 50) / 2]), light: "#a8e8ff", mid: "#2f9cf0", dark: "#1050b8", deep: "#0a2d78", line: "#e6f8ff" },
  { id: "ll-gg", x: 186, y: 108, outer: ring(8, 46, Math.PI / 8), inner: ring(8, 25, Math.PI / 8, 47), light: "#b8ff9c", mid: "#34c74a", dark: "#0d7a2c", deep: "#064a19", line: "#eaffdf" },
];
const pts = (p: Pt[]) => p.map(([x, y]) => `${x},${y}`).join(" ");

function Gem({ gem }: { gem: (typeof GEMS)[number] }) {
  const { outer, inner } = gem;
  const n = outer.length;
  let lit = "", shade = "", spokes = "";
  for (let i = 0; i < n; i++) {
    const a = outer[i], b = outer[(i + 1) % n], d = inner[(i + 1) % n], e = inner[i];
    const face = `M${a}L${b}L${d}L${e}Z`;
    if (-((a[0] + b[0]) / 2 - 50) * 0.6 - ((a[1] + b[1]) / 2 - 50) * 0.8 > 0) lit += face; else shade += face;
    spokes += `M${a}L${e}`;
  }
  return (
    <g transform={`translate(${gem.x - 24} ${gem.y - 24}) scale(0.48)`}>
      <polygon points={pts(outer)} transform="translate(0 7)" fill={INK} />
      <polygon points={pts(outer)} fill={`url(#${gem.id})`} />
      <path d={lit} fill="#fff" fillOpacity="0.32" />
      <path d={shade} fill={gem.deep} fillOpacity="0.3" />
      <polygon points={pts(inner)} fill={gem.light} />
      <path d={spokes} stroke={gem.line} strokeWidth="1.6" strokeOpacity="0.55" />
      <polygon points={pts(outer)} fill="none" stroke={INK} strokeWidth="4.2" strokeLinejoin="round" />
      <path d={`M${inner[0][0] - 2} ${inner[0][1] + 6}L${(inner[0][0] + inner[n - 1][0]) / 2} ${(inner[0][1] + inner[n - 1][1]) / 2 + 2}`} stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
    </g>
  );
}

/** One strand of the rope, drawn out along the loop as the tip digs. */
function Strand({ stroke, width, dx = 0, dy = 0 }: { stroke: string; width: number; dx?: number; dy?: number }) {
  return (
    <path d={LOOP} transform={dx || dy ? `translate(${dx} ${dy})` : undefined} fill="none" stroke={stroke} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray="1 1">
      <animate attributeName="stroke-dashoffset" values="1;1;0;0;1;1" keyTimes="0;0.03;0.45;0.8;0.81;1" calcMode="spline" keySplines="0 0 1 1;0.45 0 0.55 1;0 0 1 1;0 0 1 1;0 0 1 1" {...loop} />
    </path>
  );
}

export default function LootLassoPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="ll-dirt" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#b27c4a" />
          <stop offset="0.6" stopColor="#8c5c34" />
          <stop offset="1" stopColor="#6e4626" />
        </linearGradient>
        <radialGradient id="ll-sock">
          <stop offset="0" stopColor="#1e0e04" stopOpacity="0.45" />
          <stop offset="0.7" stopColor="#1e0e04" stopOpacity="0.25" />
          <stop offset="1" stopColor="#1e0e04" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ll-rock" cx="0.36" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#eef1f5" />
          <stop offset="0.45" stopColor="#b6bcc6" />
          <stop offset="1" stopColor="#6a717c" />
        </radialGradient>
        {GEMS.map((g) => (
          <linearGradient key={g.id} id={g.id} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" stopColor={g.light} />
            <stop offset="0.5" stopColor={g.mid} />
            <stop offset="1" stopColor={g.dark} />
          </linearGradient>
        ))}
      </defs>

      {/* the dig: dirt with strata and pebbles, under a strip of sandy surface */}
      <rect width="260" height="200" fill="url(#ll-dirt)" />
      <path d="M0 64C50 56 90 74 140 66S220 58 260 66V80C210 74 180 86 130 80S40 72 0 80Z" fill="#502808" fillOpacity="0.13" />
      <path d="M0 178C60 170 100 186 150 178S230 170 260 176V200H0Z" fill="#502808" fillOpacity="0.13" />
      <g fillOpacity="0.55">
        <ellipse cx="22" cy="40" rx="4" ry="3" fill="#d9ad78" />
        <ellipse cx="244" cy="44" rx="3" ry="2.2" fill="#6e4220" />
        <ellipse cx="18" cy="168" rx="5" ry="3.6" fill="#6e4220" />
        <ellipse cx="96" cy="188" rx="3.4" ry="2.4" fill="#c99a66" />
        <ellipse cx="236" cy="186" rx="4.6" ry="3.2" fill="#d9ad78" />
        <ellipse cx="174" cy="58" rx="2.6" ry="2" fill="#c99a66" />
      </g>
      <path d="M0 0H260V18C230 20 200 16 170 19S110 17 80 20S20 17 0 19Z" fill="#b8843e" />
      <path d="M0 0H260V13C230 15 200 11 170 14S110 12 80 15S20 12 0 14Z" fill="#f2d18a" />
      <ellipse cx={HOLE.x} cy={HOLE.y} rx="9" ry="3.4" fill="#1e0e04" fillOpacity="0.6" />

      {/* the rock stays behind in its pocket */}
      <ellipse cx="132" cy="172" rx="28" ry="21" fill="url(#ll-sock)" />
      <g transform="translate(110 148) scale(0.44)">
        <path d="M14 58C8 40 20 20 40 16C56 10 78 16 88 34C96 50 90 72 74 82C58 92 30 90 18 76C14 70 14 64 14 58Z" fill="url(#ll-rock)" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M56 40L62 52L56 60M62 52L72 54" stroke="#5a606a" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
        <path d="M28 34C34 26 44 22 52 23" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity="0.75" />
      </g>

      {/* the gems and the loop around them: cinch, then haul up into the hole, then fade back for the next dig */}
      <g>
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;0.7;0.77;0.86;0.94;1" {...loop} />
        <g transform={`translate(${HOLE.x} ${HOLE.y})`}>
          <g>
            <animateTransform
              attributeName="transform"
              type="scale"
              values="1;1;0.86;0.86;0.2;0.2;1;1"
              keyTimes="0;0.49;0.54;0.6;0.75;0.8;0.81;1"
              calcMode="spline"
              keySplines="0 0 1 1;0.3 0 0.4 1;0 0 1 1;0.6 0 0.8 1;0 0 1 1;0 0 1 1;0 0 1 1"
              {...loop}
            />
            <g transform={`translate(${-HOLE.x} ${-HOLE.y})`}>
              {GEMS.map((g) => (
                <ellipse key={g.id} cx={g.x} cy={g.y + 4} rx="30" ry="26" fill="url(#ll-sock)" />
              ))}
              {GEMS.map((g) => (
                <Gem key={g.id} gem={g} />
              ))}
              <Strand stroke="#190a02" width={8.5} dx={1.4} dy={2.4} />
              <Strand stroke={ROPE_DARK} width={8} />
              <Strand stroke={ROPE} width={5} />
            </g>
          </g>
        </g>
      </g>

      {/* the rope tip, digging ahead of the rope */}
      <g>
        <animateMotion path={LOOP} keyPoints="0;0;1;1" calcMode="spline" {...DRAW} {...loop} />
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;0.45;0.49;0.86;0.92;1" {...loop} />
        <circle r="6.2" fill={ROPE_DARK} />
        <circle r="4.4" fill="#d9a35a" />
        <path d="M1 -2.2A2.4 2.4 0 1 1 -2.2 1" stroke="#8c5626" strokeWidth="1.4" fill="none" />
        <circle cx="-1.4" cy="-1.6" r="1.3" fill="#fff" fillOpacity="0.6" />
      </g>

      {/* the payoff: a sparkle as the loot comes up */}
      <g transform={`translate(${HOLE.x} ${HOLE.y})`}>
        <g transform="scale(0)">
          <animateTransform attributeName="transform" type="scale" values="0;0;1;0;0" keyTimes="0;0.72;0.78;0.88;1" calcMode="spline" keySplines="0 0 1 1;0.2 0.8 0.3 1;0.5 0 0.8 0.6;0 0 1 1" {...loop} />
          <path d="M0-20Q3.6-3.6 20 0Q3.6 3.6 0 20Q-3.6 3.6-20 0Q-3.6-3.6 0-20Z" fill="#fff6c8" stroke="#ffcf3a" strokeWidth="2" />
          <circle r="22" fill="none" stroke="#ffcf3a" strokeWidth="3" opacity="0.7" />
        </g>
      </g>
    </svg>
  );
}
