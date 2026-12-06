import type { LevelDef } from "./types";

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: "First Dig",
    difficulty: "Very Easy",
    tip: "Drag to dig. Make a path from the balls to the jar with the same colour.",
    jars: ["red"],
    pockets: [{ x: 180, y: 200, color: "red", count: 6 }],
    solution: [
      [
        [180, 208],
        [180, 552],
      ],
    ],
    slack: 3,
  },
  {
    id: 2,
    name: "Detour",
    difficulty: "Very Easy",
    tip: "Rocks can't be dug. Go around them.",
    jars: ["yellow", "red"],
    pockets: [
      { x: 80, y: 150, color: "yellow", count: 6 },
      { x: 200, y: 280, color: "red", count: 6 },
    ],
    rocks: [{ kind: "circle", x: 232, y: 440, r: 45 }],
    solution: [
      [
        [80, 158],
        [108, 552],
      ],
      [
        [200, 288],
        [312, 418],
        [258, 552],
      ],
    ],
    slack: 2.6,
  },
  {
    id: 3,
    name: "Stacked",
    difficulty: "Easy",
    tip: "Paths that touch another pocket will mix the colours. Keep them apart.",
    jars: ["red", "blue"],
    pockets: [
      { x: 180, y: 130, color: "red", count: 6 },
      { x: 180, y: 300, color: "blue", count: 7 },
    ],
    solution: [
      [
        [180, 140],
        [104, 250],
        [108, 552],
      ],
      [
        [180, 310],
        [250, 552],
      ],
    ],
    slack: 2.2,
  },
  {
    id: 4,
    name: "Merge Lane",
    difficulty: "Easy",
    tip: "Same colours can share one path. Less digging = more stars.",
    jars: ["red", "blue"],
    pockets: [
      { x: 70, y: 130, color: "blue", count: 6 },
      { x: 290, y: 130, color: "blue", count: 6 },
      { x: 180, y: 290, color: "red", count: 7 },
    ],
    solution: [
      [
        [70, 138],
        [246, 250],
        [250, 552],
      ],
      [
        [290, 138],
        [250, 240],
      ],
      [
        [180, 300],
        [112, 552],
      ],
    ],
    slack: 1.7,
  },
  {
    id: 5,
    name: "Bridge",
    difficulty: "Medium",
    tip: "Balls drop straight through a crossing. Cut your shaft straight down through the old tunnel.",
    jars: ["purple", "red", "green"],
    pockets: [
      { x: 70, y: 120, color: "purple", count: 6 },
      { x: 180, y: 170, color: "red", count: 6 },
      { x: 300, y: 120, color: "green", count: 7 },
    ],
    tunnels: [
      [
        [24, 395],
        [300, 425],
        [292, 468],
      ],
    ],
    solution: [
      [
        [70, 128],
        [70, 552],
      ],
      [
        [180, 178],
        [180, 552],
      ],
      [
        [300, 128],
        [300, 420],
      ],
      [
        [292, 465],
        [290, 552],
      ],
    ],
    slack: 1.8,
  },
  {
    id: 6,
    name: "Rock Garden",
    difficulty: "Medium",
    tip: "The long way round is sometimes the only way.",
    jars: ["yellow", "blue", "red"],
    pockets: [
      { x: 300, y: 90, color: "yellow", count: 6 },
      { x: 140, y: 380, color: "blue", count: 6 },
      { x: 300, y: 330, color: "red", count: 6 },
    ],
    rocks: [
      { kind: "circle", x: 170, y: 170, r: 40 },
      {
        kind: "poly",
        points: [
          [96, 440],
          [232, 468],
          [232, 492],
          [96, 466],
        ],
      },
    ],
    solution: [
      [
        [300, 98],
        [240, 235],
        [25, 300],
        [58, 552],
      ],
      [
        [140, 388],
        [246, 440],
        [246, 500],
        [186, 552],
      ],
      [
        [300, 338],
        [292, 552],
      ],
    ],
    slack: 1.6,
  },
  {
    id: 7,
    name: "Take Turns",
    difficulty: "Hard",
    tip: "Both colours must pass the same gap. The order you dig in matters!",
    jars: ["green", "orange"],
    pockets: [
      { x: 80, y: 150, color: "green", count: 7 },
      { x: 280, y: 150, color: "orange", count: 7 },
    ],
    rocks: [
      {
        kind: "poly",
        points: [
          [0, 250],
          [162, 330],
          [162, 400],
          [0, 400],
        ],
      },
      {
        kind: "poly",
        points: [
          [360, 250],
          [198, 330],
          [198, 400],
          [360, 400],
        ],
      },
    ],
    solution: [
      [
        [80, 158],
        [180, 300],
        [180, 425],
        [115, 470],
        [110, 552],
      ],
      [
        [180, 425],
        [180, 495],
        [250, 552],
      ],
      [
        [280, 158],
        [180, 300],
      ],
    ],
    slack: 1.5,
  },
  {
    id: 8,
    name: "Highways",
    difficulty: "Hard",
    tip: "Build the long sloped roads first, then drop the others straight through them.",
    jars: ["red", "yellow", "green", "blue"],
    pockets: [
      { x: 310, y: 110, color: "red", count: 6 },
      { x: 140, y: 90, color: "yellow", count: 6 },
      { x: 222, y: 300, color: "green", count: 6 },
      { x: 90, y: 330, color: "blue", count: 5 },
      { x: 300, y: 300, color: "blue", count: 5 },
    ],
    rocks: [
      { kind: "circle", x: 192, y: 482, r: 22 },
      { kind: "circle", x: 60, y: 60, r: 30 },
    ],
    solution: [
      [
        [326, 122],
        [40, 200],
        [52, 552],
      ],
      [
        [90, 338],
        [300, 420],
        [306, 552],
      ],
      [
        [300, 308],
        [300, 420],
      ],
      [
        [140, 98],
        [138, 552],
      ],
      [
        [222, 308],
        [230, 552],
      ],
    ],
    slack: 1.45,
  },
  {
    id: 9,
    name: "Three Floors",
    difficulty: "Very Hard",
    tip: "Falling balls fly straight past side exits. Use that to give each colour its own floor.",
    jars: ["purple", "orange", "green", "red"],
    pockets: [
      { x: 60, y: 120, color: "purple", count: 6 },
      { x: 180, y: 60, color: "orange", count: 6 },
      { x: 300, y: 120, color: "green", count: 6 },
      { x: 322, y: 380, color: "red", count: 6 },
    ],
    rocks: [
      {
        kind: "poly",
        points: [
          [0, 230],
          [162, 290],
          [162, 335],
          [0, 335],
        ],
      },
      {
        kind: "poly",
        points: [
          [360, 230],
          [198, 290],
          [198, 335],
          [270, 335],
          [270, 345],
          [360, 345],
        ],
      },
      { kind: "circle", x: 100, y: 470, r: 22 },
    ],
    solution: [
      [
        [180, 280],
        [180, 370],
        [60, 415],
        [52, 552],
      ],
      [
        [60, 128],
        [176, 282],
      ],
      [
        [180, 370],
        [180, 430],
        [250, 455],
        [232, 552],
      ],
      [
        [300, 128],
        [184, 282],
      ],
      [
        [180, 430],
        [180, 490],
        [140, 530],
        [138, 552],
      ],
      [
        [180, 68],
        [180, 282],
      ],
      [
        [318, 388],
        [306, 552],
      ],
    ],
    slack: 1.3,
  },
  {
    id: 10,
    name: "Grand Sorter",
    difficulty: "Insane",
    tip: "Everything you've learned. Plan the whole board before the first dig.",
    jars: ["blue", "red", "yellow", "green"],
    pockets: [
      { x: 70, y: 100, color: "red", count: 6 },
      { x: 180, y: 42, color: "yellow", count: 6 },
      { x: 290, y: 100, color: "green", count: 6 },
      { x: 312, y: 330, color: "blue", count: 5 },
      { x: 108, y: 476, color: "blue", count: 4 },
    ],
    rocks: [
      {
        kind: "poly",
        points: [
          [0, 180],
          [162, 240],
          [162, 280],
          [0, 280],
        ],
      },
      {
        kind: "poly",
        points: [
          [360, 180],
          [198, 240],
          [198, 280],
          [360, 280],
        ],
      },
      { kind: "circle", x: 262, y: 540, r: 26 },
    ],
    solution: [
      [
        [312, 338],
        [40, 420],
        [50, 552],
      ],
      [
        [108, 484],
        [56, 520],
      ],
      [
        [180, 230],
        [180, 296],
        [140, 314],
        [138, 552],
      ],
      [
        [70, 108],
        [176, 232],
      ],
      [
        [180, 296],
        [180, 440],
        [300, 480],
        [310, 552],
      ],
      [
        [290, 108],
        [184, 232],
      ],
      [
        [180, 440],
        [180, 500],
        [218, 535],
        [220, 552],
      ],
      [
        [180, 50],
        [180, 232],
      ],
    ],
    slack: 1.2,
  },
];
