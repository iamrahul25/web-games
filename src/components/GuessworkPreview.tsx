/** Card scene for Guesswork: HEART and THING are on the board, SHINE is typed into the third row, its tiles turn green one by one and hop. */
const DUR = "6s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
const T = 34; // one tile
const GAP = 6;
const X0 = (260 - (5 * T + 4 * GAP)) / 2;
const Y0 = 22;
const COL = { c: ["#13a183", "#0c7a63"], p: ["#f0a331", "#c07c17"], a: ["#8a8698", "#6a6678"] } as const;
const FONT = "system-ui, -apple-system, Segoe UI, sans-serif";
const at = (c: number, r: number) => ({ x: X0 + c * (T + GAP), y: Y0 + r * (T + GAP) });

/** The guesses already made, with their marks: c right spot, p wrong spot, a not in the word. */
const DONE: [string, string][] = [
  ["HEART", "ppaaa"],
  ["THING", "accca"],
];
const ANSWER = "SHINE";

function Empty({ c, r }: { c: number; r: number }) {
  const { x, y } = at(c, r);
  return <rect x={x + 1} y={y + 1} width={T - 2} height={T - 2} rx="5" fill="#fffdf8" stroke="#d8cfbf" strokeWidth="2" />;
}

function Marked({ ch, kind, c, r }: { ch: string; kind: keyof typeof COL; c: number; r: number }) {
  const { x, y } = at(c, r);
  const [fill, shade] = COL[kind];
  return (
    <g>
      <rect x={x} y={y + 3} width={T} height={T} rx="5" fill={shade} />
      <rect x={x} y={y} width={T} height={T} rx="5" fill={fill} />
      <text x={x + T / 2} y={y + T / 2 + 7} textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff" fontFamily={FONT}>
        {ch}
      </text>
    </g>
  );
}

export default function GuessworkPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#f3efe6" />
      {Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => <Empty key={`e${r}-${c}`} c={c} r={r} />))}
      {DONE.map(([word, marks], r) => [...word].map((ch, c) => <Marked key={`d${r}-${c}`} ch={ch} kind={marks[c] as keyof typeof COL} c={c} r={r} />))}
      {[...ANSWER].map((ch, c) => {
        const { x, y } = at(c, 2);
        const typed = 0.1 + c * 0.07; // the letter appears
        const turn = 0.5 + c * 0.06; // the tile turns green
        const hop = 0.8 + c * 0.025;
        return (
          <g key={`s${c}`}>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -9;0 1;0 0;0 0" keyTimes={`0;${hop};${hop + 0.03};${hop + 0.06};${hop + 0.08};1`} {...loop} />
            <g opacity="0">
              <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${turn};${turn + 0.02};0.96;1`} {...loop} />
              <rect x={x} y={y + 3} width={T} height={T} rx="5" fill={COL.c[1]} />
              <rect x={x} y={y} width={T} height={T} rx="5" fill={COL.c[0]} />
            </g>
            <rect x={x + 1} y={y + 1} width={T - 2} height={T - 2} rx="5" fill="none" stroke="#8d8799" strokeWidth="2" opacity="0">
              <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={`0;${typed};${typed + 0.01};${turn};${turn + 0.01};1`} {...loop} />
            </rect>
            <text x={x + T / 2} y={y + T / 2 + 7} textAnchor="middle" fontSize="19" fontWeight="800" fill="#262433" fontFamily={FONT} opacity="0">
              <animate attributeName="opacity" values="0;0;1;1;0" keyTimes={`0;${typed};${typed + 0.01};0.96;1`} {...loop} />
              <animate attributeName="fill" values="#262433;#262433;#ffffff;#ffffff" keyTimes={`0;${turn};${turn + 0.02};1`} {...loop} />
              {ch}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
