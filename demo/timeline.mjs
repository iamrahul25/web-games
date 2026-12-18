// The 45 s cut: Hill Hopper hook (0-6 s), ten 3 s game cuts on the beat (120 BPM), oolo.live outro from 36 s (music drop).
// ss = where the clip is entered, dur = seconds used, crop = optional ffmpeg crop (w:h:x:y in the 1080x1920 source).
// Tag fields drive the overlay: name, sub, icon, color, y (CSS px in a 360x640 frame).
export const SEGMENTS = [
  { clip: "hill-hopper",     ss: 0.0, dur: 6, name: "Hill Hopper",     sub: "Flip it. Land it.",      icon: "🏍️", color: "#7c5cff", y: 470 },
  { clip: "rink-rush",       ss: 3.6, dur: 3, name: "Rink Rush",       sub: "Air hockey · 1v1",       icon: "🏒", color: "#ff4d8d", y: 300 },
  { clip: "business-tycoon", ss: 6.5, dur: 3, name: "Business Tycoon", sub: "Buy. Build. Bankrupt.",  icon: "🏨", color: "#2fb36d", y: 520 },
  { clip: "carrom",          ss: 7.4, dur: 3, name: "Carrom",          sub: "Flick for a triple",     icon: "🎯", color: "#e8892c", y: 470 },
  { clip: "veggie-drop",     ss: 7.0, dur: 3, name: "Veggie Drop",     sub: "Drop. Merge. Grow.",     icon: "🥕", color: "#f2a23a", y: 545, crop: "780:1387:150:230" },
  { clip: "corner-pocket",   ss: 2.2, dur: 3, name: "Corner Pocket",   sub: "8-ball pool",            icon: "🎱", color: "#1f9e5a", y: 520 },
  { clip: "coil-clash",      ss: 1.0, dur: 3, name: "Coil Clash",      sub: "Eat. Grow. Coil.",       icon: "🐍", color: "#21c7a8", y: 470 },
  { clip: "pipe-bloom",      ss: 1.0, dur: 3, name: "Pipe Bloom",      sub: "Turn pipes, grow flowers", icon: "🌸", color: "#3a9bea", y: 470 },
  { clip: "last-card",       ss: 9.8, dur: 3, name: "Last Card",       sub: "+2 · +4 · You win!",     icon: "🃏", color: "#e4453a", y: 300 },
  { clip: "tiltwood",        ss: 9.4, dur: 3, name: "Tiltwood",        sub: "3D tilt maze",           icon: "🪵", color: "#a0652e", y: 520 },
  { clip: "hedgerow-run",    ss: 3.5, dur: 3, name: "Hedgerow Run",    sub: "Endless runner",         icon: "🦊", color: "#f07a2a", y: 330 },
];
export const OUTRO_AT = SEGMENTS.reduce((a, s) => a + s.dur, 0); // 36
export const TOTAL = 45;
