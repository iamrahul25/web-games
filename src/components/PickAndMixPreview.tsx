/** Card scene for Pick & Mix: two sweets swap, three hearts line up and pop, and new sweets drop in. */
const DUR = "4s", INK = "#4a1238", CELL = 44, X0 = 20, Y0 = 34;
const COLORS = { h: "#ff2f55", o: "#ff8a1c", s: "#ffcb14", g: "#17b83a", b: "#2a8cff" };
type Kind = keyof typeof COLORS;
const SHAPES: Record<Kind, string> = {
  h: "M0 14C-16 3 -16 -12 -7 -13 -3 -13 0 -9 0 -6 0 -9 3 -13 7 -13 16 -12 16 3 0 14z",
  o: "M-15 -4A15 15 0 0 0 15 -4Q15 -8 11 -8H-11Q-15 -8 -15 -4z",
  s: "M0 -15L4.500 -5.500 15 -4 7 3 9 14 0 8.500 -9 14 -7 3 -15 -4 -4.500 -5.500z",
  g: "M-12 12C-16 -4 -4 -14 13 -13 14 4 4 15 -12 12z",
  b: "M0 -14A14 14 0 1 0 .1 -14zM0 -5A5 5 0 1 1 -.1 -5z",
};
const ROWS: Kind[][] = [["o", "g", "h", "b", "s"], ["h", "h", "s", "o", "g"], ["b", "s", "g", "s", "o"]];
const NEW: Kind[] = ["b", "s", "o"];
const cx = (c: number) => X0 + CELL * (c + 0.5), cy = (r: number) => Y0 + CELL * (r + 0.5);

function Sweet({ k }: { k: Kind }) {
  return (
    <g>
      <path d={SHAPES[k]} fill={COLORS[k]} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" fillRule="evenodd" />
      <path d="M-8 -6q2 -4 5 -4" stroke="#fff" strokeOpacity=".85" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </g>
  );
}
const slide = (values: string, keyTimes: string) => <animateTransform attributeName="transform" type="translate" values={values} keyTimes={keyTimes} dur={DUR} repeatCount="indefinite" />;

export default function PickAndMixPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="pm-bg" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9e8" />
          <stop offset="1" stopColor="#ff9dbb" />
        </linearGradient>
        <clipPath id="pm-tray">
          <rect x={X0} y={Y0} width={CELL * 5} height={CELL * 3} rx="10" />
        </clipPath>
      </defs>
      <rect width="260" height="200" fill="url(#pm-bg)" />
      <rect x={X0 - 9} y={Y0 - 9} width={CELL * 5 + 18} height={CELL * 3 + 18} rx="19" fill="#ffe3ea" stroke={INK} strokeWidth="3" />
      <rect x={X0} y={Y0} width={CELL * 5} height={CELL * 3} rx="10" fill="#561440" />
      <g clipPath="url(#pm-tray)">
        {ROWS.flatMap((row, r) => row.map((_, c) => <rect key={`${r}${c}`} x={X0 + c * CELL + 2.5} y={Y0 + r * CELL + 2.5} width={CELL - 5} height={CELL - 5} rx="9" fill="#fff" fillOpacity=".09" />))}
        {ROWS.flatMap((row, r) =>
          row.map((k, c) => {
            const [x, y] = [cx(c), cy(r)], swapDown = r === 0 && c === 2, swapUp = r === 1 && c === 2, pops = swapDown || (r === 1 && c < 2), falls = (r === 0 && c < 2) || swapUp;
            return (
              <g key={`s${r}${c}`} transform={`translate(${x} ${y})`}>
                <g>
                  {swapDown && slide(`0 0;0 0;0 ${CELL};0 ${CELL};0 0;0 0`, "0;.18;.28;.94;.941;1")}
                  {swapUp && slide(`0 0;0 0;0 ${-CELL};0 ${-CELL};0 0;0 0`, "0;.18;.28;.44;.54;1")}
                  {falls && !swapUp && slide(`0 0;0 0;0 ${CELL};0 ${CELL};0 ${CELL};0 0`, "0;.44;.54;.9;.95;1")}
                  <g>
                    {pops && <animateTransform attributeName="transform" type="scale" values="1;1;1.25;0;0;1" keyTimes="0;.32;.36;.42;.95;1" dur={DUR} repeatCount="indefinite" />}
                    {falls && !swapUp && <animateTransform attributeName="transform" type="scale" values="1;1;0;0;1" keyTimes="0;.9;.945;.955;1" dur={DUR} repeatCount="indefinite" />}
                    <Sweet k={k} />
                  </g>
                </g>
              </g>
            );
          }),
        )}
        {NEW.map((k, c) => (
          <g key={`n${c}`} transform={`translate(${cx(c)} ${cy(0)})`}>
            <g>
              {slide(`0 ${-CELL};0 ${-CELL};0 0;0 0;0 ${-CELL};0 ${-CELL}`, `0;${0.46 + c * 0.02};${0.58 + c * 0.02};.92;.94;1`)}
              <g transform="scale(0)">
                <animateTransform attributeName="transform" type="scale" values="0;0;1;1;0;0" keyTimes="0;.45;.46;.89;.935;1" dur={DUR} repeatCount="indefinite" />
                <Sweet k={k} />
              </g>
            </g>
          </g>
        ))}
        {[0, 1, 2].map((c) => (
          <circle key={`r${c}`} cx={cx(c)} cy={cy(1)} r="8" fill="none" stroke="#ffd1ea" strokeWidth="4" opacity="0">
            <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.36;.39;.5;1" dur={DUR} repeatCount="indefinite" />
            <animate attributeName="r" values="8;8;24;24" keyTimes="0;.36;.5;1" dur={DUR} repeatCount="indefinite" />
          </circle>
        ))}
      </g>
    </svg>
  );
}
