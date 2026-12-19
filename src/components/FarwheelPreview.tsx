/** Card scene for Farwheel: the rover drives under a ringed planet, takes a ramp with its rockets lit, glides on fold-out wings and lands. The land scrolls a whole number of times, so the loop is seamless. */
const DUR = "8s";
/** When the car leaves the ramp, is highest, and touches down, in shares of the loop. */
const AIR = "0;0.3;0.36;0.55;0.74;0.78;1";

const tree = (x: number, y: number, s: number, leaf: string) => (
  <g key={`${x}`} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-2 0h4v-16h-4z" fill="#7a4a3a" />
    <path d="M0-44 15-30 11-14H-11L-15-30z" fill={leaf} />
    <path d="M0-44 15-30 4-26z" fill="#fff" opacity="0.22" />
  </g>
);

const wheel = (x: number) => (
  <g transform={`translate(${x} 0)`}>
    <circle r="10" fill="#1c2430" />
    <circle r="5" fill="#d8dee2" />
    <path d="M-8 0H8M0-8V8" stroke="#1c2430" strokeWidth="2">
      <animateTransform attributeName="transform" type="rotate" from="0" to="5760" dur={DUR} repeatCount="indefinite" />
    </path>
  </g>
);

/** A strip of land that slides by `span` a whole number of times in one loop. */
function Strip({ span, times, children }: { span: number; times: number; children: React.ReactNode }) {
  return (
    <g>
      <animateTransform attributeName="transform" type="translate" from="0 0" to={`${-span} 0`} dur={`${8 / times}s`} repeatCount="indefinite" />
      {[0, 1].map((i) => (
        <g key={i} transform={`translate(${i * span} 0)`}>
          {children}
        </g>
      ))}
    </g>
  );
}

export default function FarwheelPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id="fwh-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2f86a8" />
          <stop offset="0.5" stopColor="#8fd0d8" />
          <stop offset="0.75" stopColor="#ffe6b8" />
        </linearGradient>
        <linearGradient id="fwh-ball" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffd0a4" />
          <stop offset="1" stopColor="#b85a7c" />
        </linearGradient>
        <linearGradient id="fwh-flame" x1="1" x2="0" y1="0" y2="0">
          <stop offset="0" stopColor="#eafcff" />
          <stop offset="0.35" stopColor="#5fd6ff" />
          <stop offset="1" stopColor="#5fd6ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#fwh-sky)" />
      <g transform="rotate(-16 188 46)">
        <path d="M132 46a56 14 0 0 1 112 0" fill="none" stroke="#fff3dc" strokeWidth="5" opacity="0.7" />
        <circle cx="188" cy="46" r="34" fill="url(#fwh-ball)" />
        <path d="M156 38q32 10 64-2M155 54q34 9 66 0" fill="none" stroke="#fff" strokeWidth="3" opacity="0.18" />
        <path d="M132 46a56 14 0 0 0 112 0" fill="none" stroke="#fff3dc" strokeWidth="5" />
      </g>
      <circle cx="44" cy="34" r="8" fill="#e9eef4" opacity="0.8" />

      <Strip span={280} times={1}>
        <path d="M0 140V112l24-20 18 14 26-34 22 24 20-14 28 30 22-22 26 18 18-26 24 24 26-16 26 22v28z" fill="#8a76b8" />
        <path d="m68 72 22 24-12 2-6-8-10 6zM204 82l24 24-13 1-7-8-8 4z" fill="#b9a8dc" />
      </Strip>
      <Strip span={300} times={2}>
        <path d="M0 160V134q38-18 75-4t75 0 75 0 75 4v26z" fill="#4f9a48" />
        {[tree(30, 132, 0.55, "#2f7d46"), tree(96, 130, 0.7, "#e0b23c"), tree(168, 132, 0.5, "#3b9150"), tree(236, 131, 0.65, "#2f7d46")]}
      </Strip>
      <rect y="150" width="260" height="50" fill="#6fbf46" />
      <rect y="162" width="260" height="26" fill="#434c56" />
      <path d="M0 162h260M0 188h260" stroke="#fff" strokeWidth="2" opacity="0.85" />
      <Strip span={260} times={8}>
        <path d="M6 175h32M58 175h32M110 175h32M162 175h32M214 175h32" stroke="#ffd53e" strokeWidth="3.5" />
        <path d="M20 156l3-7 2 7M88 157l3-8 2 8M150 156l2-6 3 6M226 157l3-8 3 8" fill="none" stroke="#3f8f34" strokeWidth="2" />
      </Strip>

      {/* the ramp comes by just before the car takes off */}
      <g>
        <animateTransform attributeName="transform" type="translate" values="520 0;520 0;-200 0;-200 0" keyTimes="0;0.1;0.445;1" dur={DUR} repeatCount="indefinite" />
        <path d="M0 172h74v-26Q44 168 0 172z" fill="#ffb347" />
        <path d="M14 171l10-3v4zM36 166l12-6v12H36zM60 154l14-8v26H60z" fill="#33363f" opacity="0.75" />
      </g>
      {/* shards in an arc, picked up on the way */}
      <g fill="#ffd53e" stroke="#fff3c0" strokeWidth="1">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d="m0-9 6 9-6 9-6-9z">
            <animateTransform
              attributeName="transform"
              type="translate"
              values={`${330 + i * 60} ${[100, 78, 70, 78, 102][i]};${330 + i * 60} ${[100, 78, 70, 78, 102][i]};112 ${[100, 78, 70, 78, 102][i]};112 -40;112 -40`}
              keyTimes={`0;0.28;${(0.28 + (218 + i * 60) / 1300).toFixed(3)};${(0.29 + (218 + i * 60) / 1300).toFixed(3)};1`}
              dur={DUR}
              repeatCount="indefinite"
            />
          </path>
        ))}
      </g>

      <ellipse cx="106" cy="176" rx="40" ry="5" fill="#14201f" opacity="0.35">
        <animate attributeName="rx" values="40;40;34;20;34;40;40" keyTimes={AIR} dur={DUR} repeatCount="indefinite" />
      </ellipse>
      <g>
        <animateTransform attributeName="transform" type="translate" values="104 164;104 164;104 136;104 92;104 138;104 165;104 164" keyTimes={AIR} calcMode="spline" keySplines="0 0 1 1;.3 0 .8 .8;.2 .5 .5 1;.5 0 .8 .6;.2 .4 .6 1;0 0 1 1" dur={DUR} repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="0;0;-20;-4;10;0;0" keyTimes={AIR} dur={DUR} repeatCount="indefinite" />
          <g opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.2;0.23;0.6;0.66;1" dur={DUR} repeatCount="indefinite" />
            <path d="M-38-16-92-11-38-5z" fill="url(#fwh-flame)">
              <animateTransform attributeName="transform" type="scale" values="1 1;.94 1.12;1 1" dur="0.2s" repeatCount="indefinite" />
            </path>
          </g>
          {/* far wing, body, near wing */}
          <g opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.35;0.39;0.7;0.74;1" dur={DUR} repeatCount="indefinite" />
            <path d="M-10-20 6-20-6-50-18-50z" fill="#c9452a" />
          </g>
          <path d="M-40-4v-13q0-5 6-5h14l9-15q2-3 6-3h14q4 0 6 3l8 14 18 3q7 2 7 8v8z" fill="#f0562f" />
          <path d="m-15-22 7-12q1-2 4-2h5v14zM5-36h5q3 0 4 2l7 12H5z" fill="#9fe9ff" />
          <path d="M-40-9h88" stroke="#ffd53e" strokeWidth="3" />
          <rect x="-46" y="-19" width="22" height="12" rx="5" fill="#f4ecdc" />
          <rect x="-47" y="-19" width="6" height="12" rx="2" fill="#33363f" />
          <circle cx="45" cy="-13" r="3" fill="#fff6c8" />
          <path d="M-22-37h-12M-28-37v15" stroke="#33363f" strokeWidth="3" />
          {wheel(-25)}
          {wheel(27)}
          <g opacity="0">
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.35;0.39;0.7;0.74;1" dur={DUR} repeatCount="indefinite" />
            <path d="M-16-14H14L-4 22h-18z" fill="#ff7a4d" stroke="#b83a1e" strokeWidth="1.5" />
            <path d="M-19 13h12l-3 9h-12z" fill="#fff3dc" />
          </g>
        </g>
      </g>
    </svg>
  );
}
