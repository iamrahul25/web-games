/** Card scene for Kettle Corps: the kettle hovers on its steam jet and fires at a pot on the roof, which hops with every hit. The sprites are the game's own, one path per colour. */
const DUR = "2.4s";
const loop = { dur: DUR, repeatCount: "indefinite" } as const;
type Sprite = [color: string, d: string][];
const KETTLE: Sprite = [
  ["#14202b", "M6 0h1v1h-1zM8 0h1v1h-1zM5 1h1v1h-1zM9 1h1v1h-1zM3 2h3v1h-3zM9 2h3v1h-3zM2 3h1v1h-1zM12 3h1v1h-1zM14 3h2v1h-2zM1 4h1v1h-1zM13 4h1v1h-1zM0 5h2v1h-2zM12 5h1v1h-1zM15 5h1v1h-1zM0 6h1v1h-1zM2 6h1v1h-1zM14 6h1v1h-1zM0 7h1v1h-1zM2 7h1v1h-1zM14 7h1v1h-1zM0 8h2v1h-2zM14 8h1v1h-1zM1 9h1v1h-1zM14 9h1v1h-1zM1 10h1v1h-1zM14 10h1v1h-1zM2 11h1v1h-1zM12 11h1v1h-1zM3 12h10v1h-10z"],
  ["#c98a34", "M7 0h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1z"],
  ["#f3c766", "M7 1h1v1h-1z"],
  ["#ff9a72", "M6 2h1v1h-1zM3 3h2v1h-2zM2 4h2v1h-2zM2 5h1v1h-1zM2 9h1v1h-1z"],
  ["#e8644a", "M7 2h2v1h-2zM5 3h6v1h-6zM4 4h7v1h-7zM14 4h1v1h-1zM3 5h1v1h-1zM13 5h2v1h-2zM3 6h1v1h-1zM3 7h1v1h-1zM2 8h2v1h-2zM3 9h9v1h-9zM2 10h9v1h-9zM3 11h1v1h-1z"],
  ["#a83c3d", "M11 3h1v1h-1zM11 4h2v1h-2zM15 4h1v1h-1zM13 6h1v1h-1zM13 7h1v1h-1zM12 8h2v1h-2zM12 9h2v1h-2zM11 10h3v1h-3zM4 11h8v1h-8z"],
  ["#1d2c38", "M4 5h8v1h-8zM4 6h2v1h-2zM7 6h3v1h-3zM11 6h2v1h-2zM4 7h2v1h-2zM7 7h3v1h-3zM11 7h2v1h-2zM4 8h8v1h-8z"],
  ["#fff6dc", "M6 6h1v1h-1zM10 6h1v1h-1zM6 7h1v1h-1zM10 7h1v1h-1z"],
  ["#6d8592", "M4 13h2v1h-2zM9 13h2v1h-2zM4 14h2v1h-2zM9 14h2v1h-2zM4 15h2v1h-2zM9 15h2v1h-2z"],
  ["#bd7b4d", "M3 16h10v1h-10z"],
  ["#8a5238", "M3 17h10v1h-10zM3 18h10v1h-10z"],
];
const POT: Sprite = [
  ["#14202b", "M7 0h2v1h-2zM6 1h1v1h-1zM9 1h1v1h-1zM2 2h4v1h-4zM10 2h4v1h-4zM1 3h1v1h-1zM14 3h1v1h-1zM1 4h14v1h-14zM0 5h2v1h-2zM14 5h1v1h-1zM0 6h2v1h-2zM14 6h2v1h-2zM2 7h1v1h-1zM14 7h1v1h-1zM2 8h1v1h-1zM14 8h1v1h-1zM2 9h1v1h-1zM14 9h1v1h-1zM2 10h1v1h-1zM14 10h1v1h-1zM2 11h2v1h-2zM12 11h2v1h-2zM4 12h8v1h-8z"],
  ["#c98a34", "M7 1h2v1h-2z"],
  ["#a0d4ea", "M6 2h4v1h-4zM2 3h10v1h-10zM2 5h1v1h-1zM3 9h1v1h-1z"],
  ["#5c9ec4", "M12 3h1v1h-1zM3 5h9v1h-9zM2 6h1v1h-1zM3 8h1v1h-1zM4 9h8v1h-8zM3 10h8v1h-8z"],
  ["#386691", "M13 3h1v1h-1zM12 5h2v1h-2zM13 6h1v1h-1zM13 7h1v1h-1zM12 8h2v1h-2zM12 9h2v1h-2zM11 10h3v1h-3zM4 11h8v1h-8z"],
  ["#1d2c38", "M3 6h10v1h-10zM3 7h2v1h-2zM7 7h3v1h-3zM12 7h1v1h-1zM4 8h8v1h-8z"],
  ["#fff6dc", "M5 7h2v1h-2zM10 7h2v1h-2z"],
  ["#6d8592", "M4 13h2v1h-2zM9 13h2v1h-2zM4 14h2v1h-2zM9 14h2v1h-2zM4 15h2v1h-2zM9 15h2v1h-2z"],
  ["#bd7b4d", "M3 16h10v1h-10z"],
  ["#8a5238", "M3 17h10v1h-10zM3 18h10v1h-10z"],
];
const RIFLE: Sprite = [
  ["#14202b", "M6 0h7v1h-7zM0 1h6v1h-6zM13 1h6v1h-6zM0 2h1v1h-1zM5 2h1v1h-1zM19 2h1v1h-1zM0 3h1v1h-1zM5 3h1v1h-1zM9 3h1v1h-1zM11 3h8v1h-8zM0 4h6v1h-6zM8 4h2v1h-2zM12 4h1v1h-1zM5 5h1v1h-1zM8 5h1v1h-1zM10 5h1v1h-1zM13 5h1v1h-1zM5 6h4v1h-4zM11 6h3v1h-3z"],
  ["#c98a34", "M6 1h1v1h-1zM12 1h1v1h-1zM10 4h2v1h-2zM11 5h1v1h-1z"],
  ["#f3c766", "M7 1h5v1h-5zM12 5h1v1h-1z"],
  ["#8a5238", "M1 2h1v1h-1zM1 3h4v1h-4zM6 4h2v1h-2zM6 5h2v1h-2z"],
  ["#bd7b4d", "M2 2h3v1h-3z"],
  ["#5d6f7d", "M6 2h8v1h-8zM6 3h3v1h-3zM10 3h1v1h-1z"],
  ["#a9bcc2", "M14 2h5v1h-5z"],
];
const MILL: Sprite = [
  ["#14202b", "M6 0h11v1h-11zM0 1h5v1h-5zM12 1h1v1h-1zM17 1h1v1h-1zM0 2h1v1h-1zM4 2h1v1h-1zM17 2h1v1h-1zM0 3h1v1h-1zM4 3h2v1h-2zM12 3h1v1h-1zM17 3h1v1h-1zM0 4h5v1h-5zM7 4h11v1h-11zM4 5h1v1h-1zM7 5h1v1h-1zM4 6h4v1h-4z"],
  ["#bd7b4d", "M5 1h7v1h-7zM2 2h2v1h-2z"],
  ["#5d6f7d", "M13 1h1v1h-1zM13 3h1v1h-1z"],
  ["#a9bcc2", "M14 1h3v1h-3zM14 3h3v1h-3z"],
  ["#8a5238", "M1 2h1v1h-1zM5 2h7v1h-7zM1 3h3v1h-3zM6 3h6v1h-6zM5 4h2v1h-2zM5 5h2v1h-2z"],
  ["#c98a34", "M12 2h1v1h-1z"],
  ["#1d2c38", "M13 2h4v1h-4z"],
];

const Pixels = ({ of }: { of: Sprite }) => of.map(([c, d]) => <path key={c} d={d} fill={c} />);
/** When each shot leaves, as a share of the loop. */
const SHOTS = [0.08, 0.2, 0.32];

export default function KettleCorpsPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden shapeRendering="crispEdges">
      {["#1a3244", "#203e4f", "#2a4d5a", "#3c5f64", "#5d716c", "#8a7f6c"].map((c, i) => (
        <rect key={c} y={i * 28} width="260" height="60" fill={c} />
      ))}
      {/* the lemon moon */}
      <g transform="translate(196 42)" shapeRendering="auto">
        <circle r="25" fill="#e2a93f" />
        <circle r="22.5" fill="#fff6dc" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M3 1.600L18.5 2A18.6 18.6 0 0 1 14.6 11.600Z" fill="#f7d774" transform={`rotate(${a})`} />
        ))}
      </g>
      <path d="M0 132h22v-34h10v34h26v-12h30v20h24v-52h10v52h34v-14h32v10h20v-40h10v40h42v64H0z" fill="#335a63" />
      <path d="M0 158h40v-10h28v14h50v-18h30v14h44v-10h68v52H0z" fill="#1f3c49" />
      <path d="M14 166h5v7h-5zM52 158h5v7h-5zM88 170h5v7h-5zM128 154h5v7h-5z" fill="#f3c766" />
      {/* the roof */}
      <g>
        <rect x="160" y="142" width="100" height="58" fill="#54303a" />
        {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4, 5].map((i) => <rect key={`${r}-${i}`} x={162 + i * 20 - (r % 2) * 10} y={150 + r * 13} width="18" height="11" fill="#7c483f" />))}
        <rect x="140" y="140" width="20" height="60" fill="#1f3c49" />
        <rect x="160" y="140" width="100" height="8" fill="#5fae7f" />
        <rect x="160" y="140" width="100" height="3" fill="#9be0a8" />
      </g>
      {/* the pot hops when it is hit */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 0;5 -5;3 0;3 0;8 -6;6 0;6 0;12 -9;8 0;0 0;0 0" keyTimes="0;.16;.19;.24;.28;.31;.36;.4;.43;.5;.8;1" {...loop} />
        <g transform="translate(234 83) scale(-3 3)">
          <Pixels of={POT} />
          <g transform="translate(5 11)">
            <Pixels of={MILL} />
          </g>
        </g>
      </g>
      {/* the kettle on its jet */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 -12;0 0" keyTimes="0;.5;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1" {...loop} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={i % 2 ? 53 : 37} y="128" width="11" height="11" fill={i % 3 ? "#f6e7c8" : "#a9bcc2"}>
            <animateTransform attributeName="transform" type="translate" from="0 0" to={`${(i % 3) * 7 - 12} 58`} dur=".6s" begin={`${-i * 0.1}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" from=".95" to="0" dur=".6s" begin={`${-i * 0.1}s`} repeatCount="indefinite" />
          </rect>
        ))}
        <g transform="translate(26 72) scale(3)">
          <Pixels of={KETTLE} />
          <g transform="translate(6 10)">
            <Pixels of={RIFLE} />
          </g>
        </g>
        {SHOTS.map((t) => (
          <g key={t}>
            <path d="M106 102h8v-6h8v6h8v8h-8v6h-8v-6h-8z" fill="#ffd98a" opacity="0">
              <animate attributeName="opacity" values="0;0;1;0;0" keyTimes={`0;${t};${t + 0.005};${t + 0.04};1`} calcMode="discrete" {...loop} />
            </path>
            <path d="M108 104h14v4h-14zM122 103h6v6h-6z" fill="#f3c766" opacity="0">
              <animate attributeName="opacity" values="0;1;0;0" keyTimes={`0;${t};${t + 0.1};1`} calcMode="discrete" {...loop} />
              <animateTransform attributeName="transform" type="translate" values="0 0;0 0;66 0;66 0" keyTimes={`0;${t};${t + 0.1};1`} {...loop} />
            </path>
          </g>
        ))}
      </g>
    </svg>
  );
}
