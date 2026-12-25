/** Card scene for Clackdown: keys go down one after another, and each breaks its letter off the big word. Then a new one drops in. */
const DUR = 5;
const loop = { dur: `${DUR}s`, repeatCount: "indefinite" } as const;
const t = (...s: number[]) => s.map((x) => +(x / DUR).toFixed(3)).join(";");

/** Letters as strokes in a box 34 wide and 44 high. */
const WORD = [
  { ch: "C", d: "M30 13C27 5 5 3 5 22S27 39 30 31" },
  { ch: "L", d: "M7 4V39H29" },
  { ch: "A", d: "M4 41L17 5L30 41M9 29H25" },
  { ch: "C", d: "M30 13C27 5 5 3 5 22S27 39 30 31" },
  { ch: "K", d: "M7 3V41M29 4L9 23L30 41" },
];
const ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const hit = (i: number) => 0.9 + i * 0.38;
const X = (i: number) => 26 + i * 43;

function Shards({ i }: { i: number }) {
  const at = hit(i), from = `${X(i) + 17} 60`;
  return (
    <>
      {[[-30, -34, 12], [24, -44, 10], [-8, -58, 9], [34, -10, 11]].map(([x, y, s], k) => (
        <path key={k} d={`M${-s} ${-s / 2}L${s / 2} ${-s}L${s} ${s / 4}L${-s / 4} ${s}Z`} fill={k % 2 ? "#3a383f" : "#ff3b14"} opacity="0">
          <animate attributeName="opacity" values="0;1;1;0;0" keyTimes={`0;${t(at, at + 0.5, at + 0.75)};1`} calcMode="discrete" {...loop} />
          <animateTransform
            attributeName="transform" type="translate"
            values={`${from};${from};${X(i) + 17 + x / 2} ${60 + y};${X(i) + 17 + x} ${84 + y / 4};${from}`}
            keyTimes={`0;${t(at, at + 0.3, at + 0.75)};1`} {...loop}
          />
        </path>
      ))}
    </>
  );
}

export default function ClackdownPreview() {
  const back = 3.7;
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <radialGradient id="cd-glow" cx="0.5" cy="0.36" r="0.62">
          <stop offset="0" stopColor="#fff2a0" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffd21f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="260" height="200" fill="#f7c81e">
        <animate attributeName="fill" values="#f7c81e;#f7c81e;#ff9a1f;#e8431f;#f7c81e;#f7c81e" keyTimes={`0;${t(0.9, 1.7, 2.5, 3.9)};1`} {...loop} />
      </rect>
      <rect width="260" height="200" fill="url(#cd-glow)" />
      <ellipse cx="130" cy="101" rx="112" ry="8" fill="#17131a" opacity="0.22" />

      {/* the word, thick and dark; the next letter is lit */}
      {WORD.map(({ d }, i) => (
        <g key={i}>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -130;0 -130;0 0;0 -6;0 0;0 0" keyTimes={`0;${t(hit(i), hit(i) + 0.01, back, back + 0.28, back + 0.38, back + 0.48)};1`} {...loop} />
          <g transform={`translate(${X(i)} 47)`} fill="none" strokeLinejoin="round">
            <path d={d} stroke="#17131a" strokeWidth="13" transform="translate(4 6)" />
            <path d={d} stroke="#17131a" strokeWidth="13" transform="translate(2 3)" />
            <path d={d} stroke="#4a4850" strokeWidth="13" />
            <path d={d} stroke="#fff2dc" strokeWidth="13" opacity={i ? 0 : 1}>
              {i > 0 && <animate attributeName="opacity" values="0;1;0;0" keyTimes={`0;${t(hit(i - 1) + 0.06, hit(i) + 0.02)};1`} calcMode="discrete" {...loop} />}
            </path>
          </g>
        </g>
      ))}
      {WORD.map((_, i) => <Shards key={i} i={i} />)}

      {/* the keyboard */}
      <path d="M34 112H226L254 190Q255 196 249 196H11Q5 196 6 190Z" fill="#17131a" />
      <path d="M34 112H226L252 184H8Z" fill="#3a383f" />
      {ROWS.map((row, r) => {
        const w = 17 + r * 1.9, y = 117 + r * 21.5, x0 = 130 - (row.length * w) / 2 - (r === 2 ? 4 : 0);
        return [...row].map((ch, c) => {
          const at = WORD.flatMap((l, i) => (l.ch === ch ? [hit(i)] : []));
          const keys = `0;${at.map((a) => t(a - 0.1, a + 0.12)).join(";")};1`;
          return (
            <g key={ch} transform={`translate(${x0 + c * w + 1} ${y})`}>
              <rect y="3" width={w - 2.5} height="17" rx="3.5" fill="#0c0a0e" />
              <g>
                {at.length > 0 && <animateTransform attributeName="transform" type="translate" values={`0 0;${at.map(() => "0 3;0 0").join(";")};0 0`} keyTimes={keys} calcMode="discrete" {...loop} />}
                <rect width={w - 2.5} height="17" rx="3.5" fill="#2b2930">
                  {at.length > 0 && <animate attributeName="fill" values={`#2b2930;${at.map(() => "#ff3b14;#2b2930").join(";")};#2b2930`} keyTimes={keys} calcMode="discrete" {...loop} />}
                </rect>
              </g>
            </g>
          );
        });
      })}
    </svg>
  );
}
