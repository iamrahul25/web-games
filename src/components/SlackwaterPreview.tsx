/** Card scene for Slackwater: the tide-reader walks the line on the carved stone, node by node, and a heron turns with every step. */
const DUR = "6s";
/** The slabs, back to front: top, left side, right side. */
const SLABS = [
  ["74.0,45.0 108.0,62.0 74.0,79.0 40.0,62.0", "40.0,62.0 74.0,79.0 74.0,125.0 40.0,108.0", "74.0,79.0 108.0,62.0 108.0,108.0 74.0,125.0"],
  ["108.0,62.0 142.0,79.0 108.0,96.0 74.0,79.0", "74.0,79.0 108.0,96.0 108.0,142.0 74.0,125.0", "108.0,96.0 142.0,79.0 142.0,125.0 108.0,142.0"],
  ["74.0,79.0 108.0,96.0 74.0,113.0 40.0,96.0", "40.0,96.0 74.0,113.0 74.0,159.0 40.0,142.0", "74.0,113.0 108.0,96.0 108.0,142.0 74.0,159.0"],
  ["142.0,79.0 176.0,96.0 142.0,113.0 108.0,96.0", "108.0,96.0 142.0,113.0 142.0,159.0 108.0,142.0", "142.0,113.0 176.0,96.0 176.0,142.0 142.0,159.0"],
  ["108.0,96.0 142.0,113.0 108.0,130.0 74.0,113.0", "74.0,113.0 108.0,130.0 108.0,176.0 74.0,159.0", "108.0,130.0 142.0,113.0 142.0,159.0 108.0,176.0"],
  ["142.0,113.0 176.0,130.0 142.0,147.0 108.0,130.0", "108.0,130.0 142.0,147.0 142.0,193.0 108.0,176.0", "142.0,147.0 176.0,130.0 176.0,176.0 142.0,193.0"],
  ["176.0,130.0 210.0,147.0 176.0,164.0 142.0,147.0", "142.0,147.0 176.0,164.0 176.0,210.0 142.0,193.0", "176.0,164.0 210.0,147.0 210.0,193.0 176.0,210.0"],
];
const NODES = [[74, 62], [108, 79], [142, 96], [108, 113], [142, 130], [176, 147]];
const WALK = { values: "74 62;74 62;108 79;108 79;142 96;142 96;108 113;108 113;142 130;142 130;176 147;176 147;176 147;74 62;74 62", keyTimes: "0;0.060;0.120;0.2;0.260;0.340;0.4;0.480;0.540;0.620;0.680;0.88;0.9;0.901;1" };

export default function SlackwaterPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <rect width="260" height="200" fill="#1c8795" />
      <path d="M0 0H260V52L190 78 96 40 0 72z" fill="#2aa6b8" />
      <path d="M150 0H190L70 200H10zM214 0H232L132 200H104z" fill="#fff3cf" opacity=".12" />
      <path d="M14 34h22v120H14zM226 14h20v90H226z" fill="#176572" />
      <path d="M14 34 25 28 36 34 25 40zM226 14 236 8 246 14 236 20z" fill="#7fc0b8" />
      {SLABS.map(([top, left, right], i) => (
        <g key={i}>
          <polygon points={left} fill="#a8996c" />
          <polygon points={right} fill="#6d6452" />
          <polygon points={top} fill="#f3e3b4" stroke="#d9c691" strokeWidth="1" />
        </g>
      ))}
      <path d="M74 62L108 79L142 96L108 113L142 130L176 147M108 79L74 96" fill="none" stroke="#8d7f5a" strokeWidth="2" strokeDasharray="14 10" strokeDashoffset="-12" />
      {NODES.map(([x, y], i) => (
        <path key={i} d={`M${x - 7} ${y}l7 -3.5 7 3.5 -7 3.5z`} fill={i === NODES.length - 1 ? "#fff" : "#f3e3b4"} stroke="#8d7f5a" strokeWidth="1.5" />
      ))}
      <g transform="translate(176 147)">
        <path d="M-17 0 0 -8.5 17 0 0 8.500z" fill="none" stroke="#fff" strokeWidth="2.5" />
        <path d="M-17 0V-46L17 -46V0L0 8.500z" fill="#fff" opacity=".22">
          <animate attributeName="opacity" values=".16;.34;.16" dur="2s" repeatCount="indefinite" />
        </path>
      </g>
      <g transform="translate(74 96)">
        <ellipse rx="10" ry="4.5" fill="#8d7f5a" opacity=".5" />
        <g stroke="#7c1f1c" strokeLinejoin="round" strokeLinecap="round">
          <animateTransform attributeName="transform" type="scale" values="1 1;-1 1;1 1;-1 1;1 1;1 1" keyTimes="0;.06;.2;.34;.48;1" calcMode="discrete" dur={DUR} repeatCount="indefinite" />
          <path d="M-2 0V-14M3 0V-14" strokeWidth="1.8" fill="none" />
          <path d="M-10 -15Q0 -26 9 -19L4 -12Q-3 -11 -10 -15z" fill="#d8402f" strokeWidth="1" />
          <path d="M8 -18Q14 -26 9 -32T13 -40" fill="none" stroke="#d8402f" strokeWidth="3.5" />
          <path d="M12 -43 25 -38 13 -37z" fill="#f3e3b4" strokeWidth="1" />
        </g>
      </g>
      <g transform="translate(74 62)">
        <animateTransform attributeName="transform" type="translate" values={WALK.values} keyTimes={WALK.keyTimes} dur={DUR} repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;1;0;0;1;1" keyTimes="0;.86;.89;.93;.97;1" dur={DUR} repeatCount="indefinite" />
        <ellipse rx="11" ry="5" fill="#8d7f5a" opacity=".6" />
        <path d="M-4 -1V-13M4 -1V-13" stroke="#272a4a" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M-7 -31 0 -35 7 -31 9.5 -11 0 -7 -9.5 -11z" fill="#3557e0" />
        <path d="M0 -35 7 -31 9.5 -11 0 -7z" fill="#2338a0" />
        <path d="M-7 -33 0 -29 7 -33 6 -28 0 -25 -6 -28z" fill="#faf6ec" />
        <circle cy="-39" r="6" fill="#e9b48c" />
        <path d="M-6.5 -39Q-7 -47 0 -47T6.5 -39Q0 -44 -6.5 -39z" fill="#3a2030" />
        <circle cy="-48.5" r="3" fill="#3a2030" />
      </g>
      <path d="M0 176 46 166 96 180 150 164 206 178 260 166V200H0z" fill="#176572" />
      <path d="M0 184 60 176 120 188 190 176 260 186V200H0z" fill="#0b3a44" />
    </svg>
  );
}
