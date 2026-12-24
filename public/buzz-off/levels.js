/* Buzz Off levels. World is 360 × 600, y down. Blocks are rectangles {x,y,w,h,kind} or convex polygons {pts,kind}.
 * kind: grass | dirt | stone | wood | ice | spike. Hives hang from a branch (hang) or sit on the ground.
 * Each level keeps a solution stroke (sol) that powers the hint and the headless checker
 * (node scripts/check-buzz-off.mjs). Ink is about three times the solution's length (at least 2.2x for long ones). */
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
    { name: 'First Shield', bees: 12, hives: [hang(70)], pets: [pet(200)], blocks: [ground()],
      sol: dome(200, GY, 44),
      tip: 'Draw one line to shield the hamster, then let go. Close every gap: these bees shove hard!' },
    { name: 'Corner Nook', bees: 14, hives: [hang(100), hang(240, 70)], pets: [pet(334)], blocks: [ground()],
      sol: [[354, 384], [313, 429], [272, 474]],
      tip: 'Walls help. Lean your line against the edge to close the corner.' },
    { name: 'Lookout Post', bees: 16, hives: [hang(55), hang(305)], pets: [pet(180, 400)], blocks: [ground(), R(162, 400, 36, 80, 'stone')],
      sol: arc(180, 474, 82, 140),
      tip: 'The post is too narrow to hold a dome. Build your shield up from the ground.' },
    { name: 'Ledge Tip', bees: 16, hives: [hang(70, 90)], pets: [pet(190, 380)], blocks: [ground(), R(150, 380, 210, 14, 'wood')],
      sol: [...arc(198, 374, 42, 64, 360, 180, 16), [147, 372], [143, 380], [143, 401], [172, 401]],
      tip: 'Bees can fly under the ledge. Hook your line round the tip so it cannot be shoved off.' },
    { name: 'Pit Stop', bees: 16, hives: [hang(290)], pets: [pet(180, 545)], blocks: [R(0, GY, 150, 120, 'ice'), R(210, GY, 150, 120, 'ice'), R(150, 545, 60, 55, 'dirt'), R(84, 462, 12, 18, 'stone'), R(264, 462, 12, 18, 'stone')],
      sol: [[102, 474], [180, 474], [258, 474]],
      tip: 'The edges are icy. A short lid gets shoved straight off.' },
    { name: 'Lean-To', bees: 18, hives: [hang(70, 90), hang(320, 90)], pets: [pet(214)], blocks: [ground(), R(240, 280, 36, 200, 'stone')],
      sol: [[234, 292], [192, 383], [150, 474], [96, 474]] },
    { name: 'Splash Zone', bees: 18, hives: [hang(60), hang(320, 90)], pets: [pet(188)], blocks: [R(146, GY, 84, 12, 'wood'), R(183, 492, 10, 68, 'wood'), R(0, 560, 360, 40, 'dirt')], hazards: [water(500)],
      sol: [[162, 500], [139, 500], [139, 476], [142, 468], [150, 470], ...arc(188, 474, 34, 62, 180, 360, 16), [226, 470], [234, 468], [237, 476], [237, 500], [214, 500]],
      tip: 'Bees fly under the pier too. Clip your shield round both ends of the plank.' },
    { name: 'The Cave', bees: 18, speed: 1.05, hives: [hang(50)], pets: [pet(290)], blocks: [ground(), R(130, 290, 230, 130, 'stone')],
      sol: [[124, 338], [94, 406], [64, 474], [24, 474]],
      tip: 'No room for a dome in there. Lean a line against the rock to seal the cave.' },

    // ---------------- Medium ----------------
    { name: 'Best Buddies', bees: 18, hives: [hang(150, 64)], pets: [pet(66), pet(300, 400)], blocks: [ground(), R(236, 400, 124, 80, 'stone')],
      sol: [[24, 474], [28, 438], [44, 406], [74, 384], [120, 368], [180, 352], [240, 338], [280, 330], [312, 332], [334, 348], [344, 370], [346, 394]],
      tip: 'Two hamsters at two heights. One long line has to cover both.' },
    { name: 'Ground Nest', bees: 18, speed: 1.05, hives: [sit(50, GY, 1)], pets: [pet(200)], blocks: [R(0, GY, 130, 120), R(130, GY, 160, 120, 'ice'), R(290, 560, 70, 40, 'dirt'), R(290, 544, 70, 16, 'spike'), R(110, 420, 12, 60, 'stone')],
      sol: [[104, 470], [104, 410], [128, 406], [136, 428], ...arc(200, 474, 64, 72, 195, 360).slice(1)],
      tip: 'The bees shove you along the ice toward the edge. Hook the stone post to stay put.' },
    { name: 'Ice Rink', bees: 20, hives: [hang(60), hang(300, 90)], pets: [pet(186)], blocks: [R(40, GY, 280, 120, 'ice'), R(214, 418, 16, 62, 'stone'), R(0, 560, 40, 40, 'dirt'), R(320, 560, 40, 40, 'dirt')], hazards: [water(500, 0, 40), water(500, 320, 40)],
      sol: arc(196, 474, 72, 86, 180, 360, 24),
      tip: 'On ice the bees can shove your shield right off the edge. Wrap it round the pillar.' },
    { name: 'Rockfall', bees: 16, hives: [hang(60)], pets: [pet(170)], blocks: [ground(), P([[200, 190], [360, 150], [360, 172], [200, 212]])], rocks: [{ x: 322, y: 140, r: 18 }, { x: 290, y: 140, r: 14 }],
      sol: dome(170, GY, 54),
      tip: 'Rocks will roll down. Your shield must hold or the hamster gets bonked.' },
    { name: 'Hot Floor', bees: 16, hives: [hang(60), hang(300)], pets: [pet(190, 400)], blocks: [R(130, 400, 52, 20, 'stone'), R(198, 400, 52, 20, 'stone'), R(0, 560, 360, 40, 'stone')], hazards: [lava(520)],
      sol: arc(190, 394, 100, 50, 0, 360, 36),
      tip: 'There is a crack under the hamster, and bees can fly under the platform. Draw all the way round it.' },
    { name: 'No-Draw Zone', bees: 14, hives: [hang(60)], pets: [pet(190)], blocks: [ground(), R(130, 400, 16, 80, 'stone'), R(234, 400, 16, 80, 'stone')], nodraw: [{ x: 90, y: 340, w: 200, h: 140 }],
      sol: [[100, 328], [190, 328], [280, 328]],
      tip: 'You cannot draw in the red zone. Draw above it and let gravity drop your shield into place.' },
    { name: 'Raft Ride', bees: 16, hives: [hang(60), hang(300, 80)], pets: [pet(180, 440)], blocks: [R(0, 560, 360, 40, 'dirt')], hazards: [water(472)],
      movers: [{ x: 180, y: 440, pts: [[-46, 0], [46, 0], [46, 16], [-46, 16]], dx: 70, period: 5 }],
      sol: [[152, 462], [127, 462], [127, 436], [130, 428], ...arc(180, 434, 38, 60, 180, 360, 16), [230, 428], [233, 436], [233, 462], [208, 462]],
      tip: 'The raft is tiny and drifts back and forth. Clip your shield round it so it rides along.' },

    // ---------------- Hard ----------------
    { name: 'Spike Garden', bees: 14, hives: [hang(60)], pets: [pet(206)], blocks: [ground(), R(266, 462, 94, 18, 'spike')],
      sol: dome(202, GY, 44) },
    { name: 'Hive Below', bees: 14, hives: [sit(290, 520, -1)], pets: [pet(36, 300)], blocks: [R(0, 300, 200, 300, 'grass'), R(200, 520, 160, 80)],
      sol: [[6, 204], [55, 249], [104, 294], [160, 294]],
      tip: 'The bees come up from below. Use the wall!' },
    { name: 'Triple Trouble', bees: 18, hives: [hang(50, 84), hang(180, 60), hang(310, 84)], pets: [pet(180)], blocks: [R(40, GY, 130, 20), R(190, GY, 170, 20), R(0, 540, 360, 60, 'dirt')],
      sol: [[34, 506], [34, 478], [10, 472], [60, 474], ...arc(180, 474, 56, 64, 180, 360, 16)],
      tip: 'There is a tunnel under the ground. Plug the hole as well as covering the hamster.' },
    { name: 'Shut the Door', bees: 14, ink: 300, hives: [sit(50)], pets: [pet(290, 360)], blocks: [ground(), R(0, 330, 136, 16, 'stone'), R(126, 346, 20, 44, 'stone'), R(126, 440, 20, 40, 'stone'), R(272, 360, 36, 120, 'stone')],
      sol: [[120, 352], [120, 413], [120, 474]],
      tip: 'Not enough ink to guard the hamster up there... but what if the bees never get out?' },
    { name: 'Rolling Stones', bees: 16, time: 12, hives: [hang(60)], pets: [pet(96)], blocks: [R(40, GY, 160, 120, 'ice'), R(130, 440, 12, 40, 'stone'), P([[200, 480], [360, 380], [360, 480]]), R(200, GY, 160, 120), R(0, 560, 40, 40, 'dirt')], hazards: [water(500, 0, 40)],
      rocks: [{ x: 334, y: 372, r: 20 }, { x: 296, y: 396, r: 16 }, { x: 350, y: 336, r: 13 }],
      sol: arc(103, 474, 57, 100, 180, 360, 20),
      tip: 'The rocks will shove your shield across the ice. Hook it over the stone.' },
    { name: 'Cliffside', bees: 14, hives: [hang(80, 90)], pets: [pet(334, 380)], blocks: [R(270, 380, 90, 16, 'stone'), R(0, 560, 360, 40, 'stone')], hazards: [lava(520)],
      sol: [[354, 268], [319, 321], [284, 374], [264, 372], [262, 402], [292, 402]] },
    { name: 'Floating Isle', bees: 18, hives: [hang(60), hang(300)], pets: [pet(186, 330)], blocks: [R(150, 330, 72, 22), R(0, 560, 360, 40, 'dirt')], hazards: [water(500)],
      sol: [[166, 358], [143, 358], [143, 326], [146, 318], ...arc(186, 324, 35, 58, 180, 360, 16), [226, 318], [229, 326], [229, 358], [206, 358]] },

    // ---------------- Expert ----------------
    { name: 'Elevator', bees: 18, hives: [hang(60)], pets: [pet(280, 400)], blocks: [R(0, 560, 360, 40, 'dirt')], hazards: [water(500)],
      movers: [{ x: 280, y: 400, pts: [[-36, 0], [36, 0], [36, 16], [-36, 16]], dy: 60, period: 4 }],
      sol: [[260, 422], [237, 422], [237, 396], [240, 388], ...arc(280, 394, 35, 58, 180, 360, 16), [320, 388], [323, 396], [323, 422], [300, 422]] },
    { name: 'Slippery Slope', bees: 20, speed: 1.05, hives: [hang(60)], pets: [pet(238)], blocks: [R(180, GY, 180, 120), P([[0, 360], [180, 480], [0, 480]], 'ice'), R(0, 480, 180, 120, 'dirt')],
      sol: dome(238, GY, 43) },
    { name: 'Under the Roof', bees: 22, hives: [hang(50), hang(310)], pets: [pet(180)], blocks: [ground(), R(110, 380, 140, 20, 'wood')],
      sol: arc(180, GY - 6, 130, 126, 180, 360, 24) },
    { name: 'Swarm', bees: 30, speed: 1.15, hives: [hang(50), hang(180, 60), hang(310)], pets: [pet(180, 410)], blocks: [ground(), R(166, 410, 28, 70, 'stone')],
      sol: arc(180, 474, 84, 132) },
    { name: 'Crossfire', bees: 22, hives: [hang(60, 70), sit(320, GY, -1)], pets: [pet(150, 360)], blocks: [ground(), R(90, 360, 120, 20, 'wood'), R(240, 462, 70, 18, 'spike')],
      sol: [[84, 392], [84, 352], ...arc(150, 350, 62, 58, 180, 360, 18), [216, 352], [216, 392]] },
    { name: 'Rock Rain', bees: 18, time: 12, hives: [hang(180, 60)], pets: [pet(180)], blocks: [ground(), P([[0, 200], [110, 240], [110, 256], [0, 216]]), P([[250, 240], [360, 200], [360, 216], [250, 256]])],
      rocks: [{ x: 30, y: 186, r: 14 }, { x: 330, y: 186, r: 14 }, { x: 60, y: 160, r: 11 }],
      sol: dome(180, GY, 50) },
    { name: 'Long Watch', bees: 22, time: 15, hives: [hang(50), hang(310)], pets: [pet(186)], blocks: [R(40, GY, 280, 120, 'ice'), R(142, 418, 16, 62, 'stone'), R(0, 560, 40, 40, 'dirt'), R(320, 560, 40, 40, 'dirt')], hazards: [water(500, 0, 40), water(500, 320, 40)],
      ink: 590, sol: arc(182, 474, 72, 78, 180, 360, 24),
      tip: 'Fifteen seconds on the ice this time. Hang in there!' },
    { name: 'Grand Finale', bees: 24, speed: 1.1, hives: [hang(50), hang(310)], pets: [pet(180, 430)], blocks: [R(0, 560, 360, 40, 'stone')], hazards: [lava(500)],
      movers: [{ x: 180, y: 430, pts: [[-40, 0], [40, 0], [40, 16], [-40, 16]], dx: 50, period: 6 }],
      sol: [[156, 452], [133, 452], [133, 426], [136, 418], ...arc(180, 424, 34, 60, 180, 360, 16), [224, 418], [227, 426], [227, 452], [204, 452]] },
  ];

  const len = (s) => s.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0);
  for (const l of L) {
    if (!l.ink) l.ink = Math.ceil(Math.max(len(l.sol) * 2.2, Math.min(len(l.sol) * 3, len(l.sol) + 340)) / 10) * 10;
    l.time = l.time || 10;
  }
  root.BUZZ_LEVELS = L;
})(typeof window !== 'undefined' ? window : globalThis);
