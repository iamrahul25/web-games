/** Card scene for Last Bite: a blue monster eats its way along the street, grows, and bites the red one, while the dark closes in. */
const loop = { dur: "6s", repeatCount: "indefinite" } as const;
const INK = "#1b1535";

/** A monster seen from above, facing right, its middle at 0,0. The two jaws open and shut. */
function Monster({ body, dark, times }: { body: string; dark: string; times?: string }) {
  const n = times ? times.split(";").length : 0;
  const swing = (a: number) => Array.from({ length: n }, (_, i) => (i % 2 ? 2 : a)).join(";");
  const jaw = (side: 1 | -1) => (
    <g transform={`translate(14 ${side * 5})`}>
      <g transform={`rotate(${side * 24})`}>
        {times && <animateTransform attributeName="transform" type="rotate" values={swing(side * 24)} keyTimes={times} {...loop} />}
        <path d={`M-4 0Q8 ${side * 17} 34 ${side * 3}L30 ${-side * 1}L4 ${-side * 3}z`} fill={body} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <path d={`M8 ${-side * 1}l3 ${-side * 8}l4 ${side * 8}l3 ${-side * 8}l4 ${side * 8}l3 ${-side * 7}l3 ${side * 8}z`} fill="#fff" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
      </g>
    </g>
  );
  return (
    <g>
      <g stroke={INK} strokeWidth="9" strokeLinecap="round" fill="none">
        <path d="M8 -16L20 -34M-6 -18L-10 -38M-18 -12L-36 -26M8 16L20 34M-6 18L-10 38M-18 12L-36 26" />
        <path d="M8 -16L20 -34M-6 -18L-10 -38M-18 -12L-36 -26M8 16L20 34M-6 18L-10 38M-18 12L-36 26" stroke={dark} strokeWidth="5" />
      </g>
      <circle cx="16" r="13" fill="#7a1530" />
      {jaw(-1)}
      {jaw(1)}
      <path d="M22 0Q20 -20 -2 -24Q-28 -22 -30 0Q-28 22 -2 24Q20 20 22 0z" fill={body} stroke={INK} strokeWidth="2.5" />
      <path d="M-2 -24Q-28 -22 -30 0L-8 -6z" fill="#fff" opacity="0.25" />
      <path d="M-30 0Q-28 22 -2 24L-8 -6z" fill={dark} opacity="0.55" />
      <g fill="#fff" stroke={INK} strokeWidth="2">
        <ellipse cx="9" cy="-9" rx="6" ry="5.5" />
        <ellipse cx="9" cy="9" rx="6" ry="5.5" />
      </g>
      <circle cx="11.5" cy="-8" r="2.6" fill={INK} />
      <circle cx="11.5" cy="8" r="2.6" fill={INK} />
      <path d="M2 -16L15 -11M2 16L15 11" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}

/** A zombie that waits, then is pulled into the jaws at time t. */
function Zombie({ x, y, t, to }: { x: number; y: number; t: number; to: number }) {
  const at = `0;${(t - 0.05).toFixed(3)};${t};${t + 0.001};0.97;0.98;1`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <animateTransform attributeName="transform" type="translate" values={`${x} ${y};${x} ${y};${to} 104;${to} 104;${to} 104;${x} ${y};${x} ${y}`} keyTimes={at} {...loop} />
      <g>
        <animate attributeName="opacity" values="1;1;1;0;0;1;1" keyTimes={at} {...loop} />
        <path d="M-2 -7L-14 -9M-2 7L-14 9" stroke="#7fae5e" strokeWidth="5" strokeLinecap="round" />
        <ellipse rx="7" ry="11" fill="#6a5b8c" stroke={INK} strokeWidth="1.5" />
        <circle cx="-1" r="6.5" fill="#93c26c" stroke={INK} strokeWidth="1.5" />
      </g>
    </g>
  );
}

export default function LastBitePreview() {
  const chew = "0;0.17;0.2;0.25;0.29;0.34;0.4;0.5;0.62;0.66;0.72;0.8;1";
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#5b5d74" />
      <path d="M0 0H260V46H0zM0 162H260V200H0z" fill="#c3b9ae" />
      <path d="M0 46H260M0 162H260" stroke="#9c9186" strokeWidth="4" />
      <path d="M0 22H260M40 0V46M100 0V46M160 0V46M220 0V46M0 182H260M20 162V200M80 162V200M140 162V200M200 162V200" stroke="#b3a89c" strokeWidth="1.5" />
      <path d="M8 104H34M58 104H84M108 104H134M158 104H184" stroke="#efe9db" strokeWidth="5" />
      <path d="M208 54h44v9h-44zM208 71h44v9h-44zM208 88h44v9h-44zM208 105h44v9h-44zM208 122h44v9h-44zM208 139h44v9h-44z" fill="#efe9db" opacity="0.9" />
      <g stroke="#3e6b34" strokeWidth="2">
        <path d="M18 4l16 -8l18 6l6 18l-10 14l-20 2l-14 -14z" fill="#5d9148" />
        <path d="M30 6l10 -4l8 12l-10 10l-12 -6z" fill="#79ad5f" stroke="none" />
      </g>
      <circle cx="152" cy="184" r="15" fill="#7d7a88" stroke="#5f5c6c" strokeWidth="4" />
      <circle cx="152" cy="184" r="8" fill="none" stroke="#5f5c6c" strokeWidth="2.5" />

      {/* what is left of the red one */}
      <g opacity="0" fill="#e0483e">
        <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.665;.67;.94;.97;1" {...loop} />
        <path d="M196 78l10 -8l4 12zM226 74l12 2l-6 10zM238 116l10 6l-12 6zM206 134l-10 8l-2 -12z" stroke={INK} strokeWidth="2" />
        <circle cx="222" cy="134" r="4" />
        <circle cx="186" cy="96" r="3" />
        <circle cx="244" cy="98" r="5" />
      </g>

      <Zombie x={104} y={84} t={0.2} to={86} />
      <Zombie x={132} y={126} t={0.29} to={106} />
      <Zombie x={160} y={88} t={0.4} to={128} />

      {/* the rival looks round too late */}
      <g transform="translate(220 104) scale(.8)">
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;.66;.665;.97;.99;1" {...loop} />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="70;95;60;180;180;70" keyTimes="0;.25;.5;.6;.95;1" {...loop} />
          <Monster body="#f0483e" dark="#a92a30" />
        </g>
      </g>

      <g transform="translate(52 104)">
        <animateTransform attributeName="transform" type="translate" values="52 104;52 104;68 104;94 104;112 104;104 104;176 104;176 104;52 104" keyTimes="0;.1;.2;.29;.42;.6;.66;.96;1" {...loop} />
        <g transform="scale(.9)">
          <animateTransform attributeName="transform" type="scale" values=".9;.9;1;1;1.12;1.12;1.26;1.26;1.5;1.5;.9" keyTimes="0;.2;.22;.29;.31;.4;.43;.68;.72;.95;1" {...loop} />
          <Monster body="#1fa2f0" dark="#1368b0" times={chew} />
        </g>
      </g>

      {/* the ring */}
      <circle cx="130" cy="104" r="190" fill="none" stroke="#120c2c" strokeOpacity="0.72" strokeWidth="100">
        <animate attributeName="r" values="190;158;190" keyTimes="0;.95;1" {...loop} />
      </circle>
      <circle cx="130" cy="104" r="140" fill="none" stroke="#ff6b4a" strokeWidth="3">
        <animate attributeName="r" values="140;108;140" keyTimes="0;.95;1" {...loop} />
      </circle>
    </svg>
  );
}
