/* Buzz Off levels. World is 360 × 600, y down. Blocks are rectangles {x,y,w,h,kind} or convex polygons {pts,kind}.
 * kind: grass | dirt | stone | wood | ice | spike. Hives hang from a branch (hang) or sit on the ground.
 * Each level keeps a solution stroke (sol) that powers the hint and the headless checker
 * (node scripts/check-buzz-off.mjs). Ink defaults to a bit over twice the solution's length. */
(function (root) {
  const GY = 480, PR = root.BuzzEngine.PET_R, GROW = PR - 16; // shields grow with the hamster
  const R = (x, y, w, h, kind = 'grass') => ({ x, y, w, h, kind });
  const P = (pts, kind = 'stone') => ({ pts, kind });
  const ground = (y = GY, kind = 'grass', x0 = 0, x1 = 360) => R(x0, y, x1 - x0, 600 - y, kind);
  const pet = (x, gy = GY) => ({ x, y: gy - PR - 0.5 });
  const hang = (x, y = 78) => ({ x, y, hang: true });
  const sit = (x, gy = GY, side = 1) => ({ x, y: gy - 26, mx: 17 * side, my: 5 });
  const r1 = (v) => Math.round(v * 10) / 10;
  const arc = (cx, cy, rx, ry = rx, a0 = 180, a1 = 360, n = 20) =>
    Array.from({ length: n + 1 }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [r1(cx + rx * Math.cos(a)), r1(cy + ry * Math.sin(a))]; });
  const dome = (x, gy, rx, ry = rx) => arc(x, gy - 6.5, rx + GROW, ry + GROW);
  const water = (y, x = 0, w = 360) => ({ t: 'water', x, y, w, h: 600 - y });
  const lava = (y, x = 0, w = 360) => ({ t: 'lava', x, y, w, h: 600 - y });

  const L = [
    // ---------------- Easy ----------------
    { name: 'First Shield', bees: 8, speed: 0.9, hives: [hang(70)], pets: [pet(200)], blocks: [ground()],
      sol: dome(200, GY, 44),
      tip: 'Draw one line to shield the hamster, then let go. Keep the bees off for 10 seconds!' },
    { name: 'Corner Nook', bees: 10, speed: 0.9, hives: [hang(100)], pets: [pet(334)], blocks: [ground()],
      sol: [[354, 384], [313, 429], [272, 474]],
      tip: 'Walls help. Lean your line against the edge to close the corner.' },
    { name: 'Both Sides', bees: 12, hives: [hang(55), hang(305)], pets: [pet(180)], blocks: [ground()],
      sol: dome(180, GY, 46),
      tip: 'Two hives! Bees will come at you from both sides.' },
    { name: 'High Ledge', bees: 12, hives: [hang(70, 90)], pets: [pet(290, 350)], blocks: [ground(), R(190, 350, 170, 130, 'stone')],
      sol: dome(290, 350, 42) },
    { name: 'Pit Stop', bees: 12, hives: [hang(290)], pets: [pet(180, 545)], blocks: [R(0, GY, 150, 120), R(210, GY, 150, 120), R(150, 545, 60, 55, 'dirt')],
      sol: [[128, 474], [180, 474], [232, 474]],
      tip: 'A short lid is all it takes. Less ink means more stars.' },
    { name: 'Lean-To', bees: 12, hives: [hang(70, 90)], pets: [pet(214)], blocks: [ground(), R(240, 280, 36, 200, 'stone')],
      sol: [[234, 300], [192, 387], [150, 474]] },
    { name: 'Splash Zone', bees: 12, hives: [hang(60)], pets: [pet(186)], blocks: [R(0, GY, 240, 120), R(240, 560, 120, 40, 'dirt')], hazards: [water(500, 240, 120)],
      sol: dome(186, GY, 42),
      tip: 'Careful near the water. If your shield shoves the hamster in, it is game over.' },
    { name: 'The Cave', bees: 14, hives: [hang(50)], pets: [pet(290)], blocks: [ground(), R(130, 290, 230, 110, 'stone')],
      sol: [[124, 318], [94, 396], [64, 474]],
      tip: 'Only one way in. Lean a line against the rock to seal the cave.' },

    // ---------------- Medium ----------------
    { name: 'Best Buddies', bees: 14, hives: [hang(180, 64)], pets: [pet(120), pet(240)], blocks: [ground()],
      sol: arc(180, GY - 6, 112, 72),
      tip: 'Two hamsters this time. Keep them both safe.' },
    { name: 'Ground Nest', bees: 16, hives: [sit(50, GY, 1)], pets: [pet(250)], blocks: [ground()],
      sol: dome(250, GY, 42),
      tip: 'This hive sits on the ground, so the bees fly in low.' },
    { name: 'Ice Rink', bees: 16, hives: [hang(60)], pets: [pet(186)], blocks: [ground(GY, 'ice'), R(110, 466, 12, 14, 'stone'), R(250, 466, 12, 14, 'stone')],
      sol: dome(186, GY, 50),
      tip: 'Ice is slippery! Rest your shield against the stones so it cannot slide.' },
    { name: 'Rockfall', bees: 12, hives: [hang(60)], pets: [pet(170)], blocks: [ground(), P([[200, 190], [360, 150], [360, 172], [200, 212]])], rocks: [{ x: 322, y: 140, r: 16 }],
      sol: dome(170, GY, 48),
      tip: 'A rock will roll down. Your shield must hold or the hamster gets bonked.' },
    { name: 'Hot Floor', bees: 14, hives: [hang(300)], pets: [pet(190, 400)], blocks: [R(120, 400, 140, 24, 'stone'), R(0, 560, 360, 40, 'stone')], hazards: [lava(520)],
      sol: dome(190, 400, 42) },
    { name: 'No-Draw Zone', bees: 14, hives: [hang(60)], pets: [pet(190)], blocks: [ground(), R(130, 400, 16, 80, 'stone'), R(234, 400, 16, 80, 'stone')], nodraw: [{ x: 90, y: 340, w: 200, h: 140 }],
      sol: [[118, 328], [190, 328], [262, 328]],
      tip: 'You cannot draw in the red zone. Draw above it and let gravity drop your shield into place.' },
    { name: 'Raft Ride', bees: 12, hives: [hang(60)], pets: [pet(180, 440)], blocks: [R(0, 560, 360, 40, 'dirt')], hazards: [water(472)],
      movers: [{ x: 180, y: 440, pts: [[-62, 0], [62, 0], [62, 16], [-62, 16]], dx: 70, period: 5 }],
      sol: dome(180, 440, 42),
      tip: 'The raft drifts back and forth. Your shield rides along with it.' },

    // ---------------- Hard ----------------
    { name: 'Spike Garden', bees: 14, hives: [hang(60)], pets: [pet(206)], blocks: [ground(), R(266, 462, 94, 18, 'spike')],
      sol: dome(202, GY, 44) },
    { name: 'Hive Below', bees: 14, hives: [sit(290, 520, -1)], pets: [pet(36, 300)], blocks: [R(0, 300, 200, 300, 'grass'), R(200, 520, 160, 80)],
      sol: [[6, 204], [55, 249], [104, 294]],
      tip: 'The bees come up from below. Use the wall!' },
    { name: 'Triple Trouble', bees: 18, hives: [hang(50, 84), hang(180, 60), hang(310, 84)], pets: [pet(180)], blocks: [ground()],
      sol: dome(180, GY, 44) },
    { name: 'Cap the Hive', bees: 12, ink: 200, hives: [sit(70)], pets: [pet(290, 360)], blocks: [ground(), R(30, 400, 14, 80, 'stone'), R(96, 400, 14, 80, 'stone'), R(272, 360, 36, 120, 'stone')],
      sol: [[24, 394], [70, 394], [116, 394]],
      tip: 'No room for a shield up there... but what if the bees never get out?' },
    { name: 'Rolling Stones', bees: 12, hives: [hang(60)], pets: [pet(110)], blocks: [ground(), P([[200, 480], [360, 380], [360, 480]])], rocks: [{ x: 322, y: 386, r: 14 }, { x: 346, y: 370, r: 12 }],
      sol: dome(110, GY, 44) },
    { name: 'Cliffside', bees: 14, hives: [hang(80, 90)], pets: [pet(334, 380)], blocks: [R(270, 380, 90, 16, 'stone'), R(0, 560, 360, 40, 'stone')], hazards: [lava(520)],
      sol: [[354, 268], [319, 321], [284, 374]] },
    { name: 'Floating Isle', bees: 16, hives: [hang(60), hang(300)], pets: [pet(185, 330)], blocks: [R(128, 330, 114, 22), R(0, 560, 360, 40, 'dirt')], hazards: [water(500)],
      sol: dome(185, 330, 41, 46) },

    // ---------------- Expert ----------------
    { name: 'Elevator', bees: 16, hives: [hang(60)], pets: [pet(280, 400)], blocks: [R(0, 560, 360, 40, 'dirt')], hazards: [water(500)],
      movers: [{ x: 280, y: 400, pts: [[-60, 0], [60, 0], [60, 16], [-60, 16]], dy: 60, period: 4 }],
      sol: dome(280, 400, 42) },
    { name: 'Slippery Slope', bees: 16, hives: [hang(60)], pets: [pet(238)], blocks: [R(180, GY, 180, 120), P([[0, 360], [180, 480], [0, 480]], 'ice'), R(0, 480, 180, 120, 'dirt')],
      sol: dome(238, GY, 43) },
    { name: 'Under the Roof', bees: 18, hives: [hang(50), hang(310)], pets: [pet(180)], blocks: [ground(), R(110, 380, 140, 20, 'wood')],
      sol: arc(180, GY - 6, 130, 126, 180, 360, 24) },
    { name: 'Swarm', bees: 30, speed: 1.15, hives: [hang(50), hang(180, 60), hang(310)], pets: [pet(180)], blocks: [ground()],
      sol: dome(180, GY, 46) },
    { name: 'Crossfire', bees: 18, hives: [hang(60, 70), sit(320, GY, -1)], pets: [pet(150, 360)], blocks: [ground(), R(90, 360, 120, 20, 'wood'), R(240, 462, 70, 18, 'spike')],
      sol: dome(150, 360, 42) },
    { name: 'Rock Rain', bees: 14, hives: [hang(180, 60)], pets: [pet(180)], blocks: [ground(), P([[0, 200], [110, 240], [110, 256], [0, 216]]), P([[250, 240], [360, 200], [360, 216], [250, 256]])],
      rocks: [{ x: 30, y: 186, r: 14 }, { x: 330, y: 186, r: 14 }, { x: 60, y: 160, r: 11 }],
      sol: dome(180, GY, 50) },
    { name: 'Long Watch', bees: 20, time: 15, hives: [hang(50), hang(310)], pets: [pet(186)], blocks: [ground(GY, 'ice'), R(110, 466, 12, 14, 'stone'), R(250, 466, 12, 14, 'stone')],
      sol: dome(186, GY, 50),
      tip: 'Fifteen seconds this time. Hang in there!' },
    { name: 'Grand Finale', bees: 24, speed: 1.1, hives: [hang(50), hang(310)], pets: [pet(180, 430)], blocks: [R(0, 560, 360, 40, 'stone')], hazards: [lava(500)],
      movers: [{ x: 180, y: 430, pts: [[-64, 0], [64, 0], [64, 16], [-64, 16]], dx: 50, period: 6 }],
      sol: dome(180, 430, 44) },
  ];

  const len = (s) => s.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
  for (const l of L) {
    if (!l.ink) l.ink = Math.ceil((len(l.sol) * 2.1) / 10) * 10;
    l.time = l.time || 10;
  }
  root.BUZZ_LEVELS = L;
})(typeof window !== 'undefined' ? window : globalThis);
