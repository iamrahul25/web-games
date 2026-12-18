/** Card scene for Hedgerow Run: the hare runs away from you down a lane between hedges while hay bales and coins come towards it. Everything loops. */
const DUR = "2.4s";

/** A thing on the lane: it slides from the horizon to the front and grows as it comes. */
function Coming({ lane, delay, children }: { lane: number; delay: string; children: React.ReactNode }) {
  // from a point near the vanishing point to a spot in the right lane at the bottom
  const fromX = 130 + lane * 6, toX = 130 + lane * 70;
  return (
    <g opacity="0">
      <animateTransform attributeName="transform" type="translate" values={`${fromX} 96;${toX} 212`} keyTimes="0;1" calcMode="spline" keySplines="0.6 0 1 1" dur={DUR} begin={delay} repeatCount="indefinite" />
      <animate attributeName="opacity" values="0;1;1" keyTimes="0;0.15;1" dur={DUR} begin={delay} repeatCount="indefinite" />
      <g>
        <animateTransform attributeName="transform" type="scale" values="0.15;1.25" keyTimes="0;1" calcMode="spline" keySplines="0.6 0 1 1" dur={DUR} begin={delay} repeatCount="indefinite" />
        {children}
      </g>
    </g>
  );
}

const Bale = () => (
  <g stroke="#33211f" strokeWidth="2.5" strokeLinejoin="round">
    <rect x="-22" y="-26" width="44" height="26" rx="4" fill="#e8b23c" />
    <path d="M-22 -17h44M-22 -9h44" stroke="#c48a22" strokeWidth="2" />
  </g>
);
const Coin = () => (
  <g transform="translate(0 -24)">
    <circle r="9" fill="#ffc93c" stroke="#33211f" strokeWidth="2.5" />
    <circle r="4.5" fill="none" stroke="#e0901a" strokeWidth="2" />
  </g>
);

export default function HedgerowRunPreview() {
  return (
    <svg viewBox="0 0 260 200" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="hr-sky" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5fb3e6" />
          <stop offset="1" stopColor="#d4ecee" />
        </linearGradient>
      </defs>
      <rect width="260" height="200" fill="url(#hr-sky)" />
      <circle cx="206" cy="36" r="15" fill="#fff6ce" />
      <path d="M24 44a10 10 0 0 1 18-5 12 12 0 0 1 22 4 7 7 0 0 1 1 14H25a7 7 0 0 1-1-13z" fill="#fff" />
      <path d="M0 96q30-16 60-6t70-4 70 2 60 4v108H0z" fill="#5fa447" />
      <rect y="96" width="260" height="104" fill="#84c34c" />
      {/* the lane and its hedges */}
      <path d="M118 96h24l118 104H0z" fill="#e3bd84" />
      <path d="M126 96h2L66 200h-6zM132 96h2l66 104h-6z" fill="#c99b5e" opacity="0.55" />
      <path d="M0 116l112-20L0 200z" fill="#3f8a2a" />
      <path d="M260 116l-112-20 112 104z" fill="#3f8a2a" />
      {/* bands on the lane slide towards you */}
      <g fill="#dab37a">
        {[0, 1, 2].map((i) => (
          <path key={i} d="M-60 0h120l40 14h-200z" opacity="0">
            <animateTransform attributeName="transform" type="translate" values="130 98;130 200" dur="0.8s" begin={`${i * -0.27}s`} repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.6 0 1 1" />
            <animate attributeName="opacity" values="0;1" dur="0.8s" begin={`${i * -0.27}s`} repeatCount="indefinite" />
          </path>
        ))}
      </g>
      <Coming lane={1} delay="0s"><Coin /></Coming>
      <Coming lane={-1} delay="-0.8s"><Bale /></Coming>
      <Coming lane={0} delay="-1.6s"><Coin /></Coming>
      {/* the hare, from behind, bobbing as it runs */}
      <g transform="translate(130 186)">
        <g>
          <animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="0.36s" repeatCount="indefinite" />
          <ellipse cy="4" rx="22" ry="5" fill="#33211f" opacity="0.18" />
          <g stroke="#33211f" strokeWidth="3" strokeLinejoin="round">
            <path d="M-12 -62q-6-30 2-34 7 2 5 34z" fill="#f4e6d2" />
            <path d="M5 -62q2-30 11-32 6 6-3 34z" fill="#f4e6d2" />
            <ellipse cy="-24" rx="20" ry="23" fill="#f4e6d2" />
            <circle cy="-56" r="16" fill="#f4e6d2" />
            <path d="M-17 -45q17 8 34 0l2 8q-19 8-38 0z" fill="#e8452e" />
            <path d="M9 -41l14 12-6 6-12-12z" fill="#e8452e" />
            <circle cy="-6" r="7" fill="#fff" />
            <ellipse cx="-12" cy="0" rx="8" ry="5" fill="#e9d6bc" />
            <ellipse cx="12" cy="0" rx="8" ry="5" fill="#e9d6bc" />
          </g>
        </g>
      </g>
    </svg>
  );
}
