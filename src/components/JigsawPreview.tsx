/** Card scene for Jigsaw Puzzle: a photo cut into twelve pieces, with the last two dropping into place one after the other. */
const COLS = 4, ROWS = 3, W = 65, H = 67, DUR = "6s";
const PHOTO = "/jigsaw/art/butterfly-s.webp";
const f = (n: number) => +n.toFixed(1);

type Point = [number, number];
/** Half of one cut at a time: how far along the side, and how far out the tab reaches. */
const CUT: Point[] = [[0, 0], [0.2, 0.02], [0.52, -0.1], [0.4, 0.1], [0.3, 0.3], [0.7, 0.3], [0.6, 0.1], [0.48, -0.1], [0.8, -0.02], [1, 0]];
/** Which way the tab on a cut points: a fixed pattern that looks shuffled. */
const way = (k: number) => ((k * 7) % 5 < 2 ? -1 : 1);
const curves = (pts: Point[]) => [1, 4, 7].map((k) => `C${pts.slice(k, k + 3).map(([x, y]) => `${f(x)} ${f(y)}`).join(" ")}`).join("");
/** The cut under row r of column c, left to right, and the one right of column c in row r, top to bottom. */
const below = (c: number, r: number): Point[] => CUT.map(([u, v]) => [(c + u) * W, (r + 1) * H + v * W * way(c + r * 5)]);
const right = (c: number, r: number): Point[] => CUT.map(([u, v]) => [(c + 1) * W + v * W * way(c * 3 + r + 2), (r + u) * H]);

/** The outline of one piece away from the border. */
function outline(c: number, r: number) {
  return `M${c * W} ${r * H}${curves(below(c, r - 1))}${curves(right(c, r))}${curves(below(c, r).reverse())}${curves(right(c - 1, r).reverse())}Z`;
}

const CUTS: string[] = [];
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    if (r < ROWS - 1) CUTS.push(`M${c * W} ${(r + 1) * H}${curves(below(c, r))}`);
    if (c < COLS - 1) CUTS.push(`M${(c + 1) * W} ${r * H}${curves(right(c, r))}`);
  }
}

// the loose pieces: column, row, where they wait, how far they are turned, and when they land
const LOOSE = [
  { c: 1, r: 1, from: [-46, 38], turn: -14, land: 0.3 },
  { c: 2, r: 1, from: [44, 30], turn: 12, land: 0.55 },
];
const END = 0.93;

export default function JigsawPreview() {
  const photo = <image href={PHOTO} width={COLS * W} height={ROWS * H} preserveAspectRatio="xMidYMid slice" />;
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        {LOOSE.map((p, k) => (
          <clipPath key={k} id={`jigsaw-p${k}`}>
            <path d={outline(p.c, p.r)} />
          </clipPath>
        ))}
      </defs>
      {photo}
      <path d={CUTS.join("")} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" transform="translate(0.8 0.8)" />
      <path d={CUTS.join("")} fill="none" stroke="#06120f" strokeOpacity="0.6" strokeWidth="1.2" />
      {LOOSE.map((p, k) => (
        <path key={k} d={outline(p.c, p.r)} fill="#dff0ec" stroke="#0b3b35" strokeOpacity="0.45" strokeWidth="1.5" />
      ))}
      {LOOSE.map((p, k) => {
        const times = `0;${(p.land - 0.16).toFixed(2)};${p.land};${END};1`;
        const ease = { calcMode: "spline" as const, keySplines: "0 0 1 1;.4 0 .2 1;0 0 1 1;.4 0 .2 1", dur: DUR, repeatCount: "indefinite" };
        const d = outline(p.c, p.r);
        const away = p.from.join(" ");
        const middle = `${(p.c + 0.5) * W} ${(p.r + 0.5) * H}`;
        return (
          <g key={k}>
            <animateTransform attributeName="transform" type="translate" values={`${away};${away};0 0;0 0;${away}`} keyTimes={times} {...ease} />
            <g>
              <animateTransform attributeName="transform" type="rotate" values={`${p.turn} ${middle};${p.turn} ${middle};0 ${middle};0 ${middle};${p.turn} ${middle}`} keyTimes={times} {...ease} />
              <path d={d} fill="#04110f" transform="translate(2 5)" opacity="0.35">
                <animate attributeName="opacity" values="0.35;0.35;0;0;0.35" keyTimes={times} dur={DUR} repeatCount="indefinite" />
              </path>
              <g clipPath={`url(#jigsaw-p${k})`}>{photo}</g>
              <path d={d} fill="none" stroke="#06120f" strokeOpacity="0.65" strokeWidth="1.2" />
              <path d={d} fill="none" stroke="#fff3b8" strokeWidth="4" opacity="0">
                <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${p.land};${(p.land + 0.02).toFixed(2)};${(p.land + 0.12).toFixed(2)};1`} dur={DUR} repeatCount="indefinite" />
              </path>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
