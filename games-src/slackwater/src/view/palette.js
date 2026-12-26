// Colors. Two rules hold everywhere: creatures are red, machines are orange.
const h = (x) => [((x >> 16) & 255) / 255, ((x >> 8) & 255) / 255, (x & 255) / 255];
export const hex = h;
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];

export const C = {
  red: h(0xe2402a), redDark: h(0x8e1f1c), redLight: h(0xf4714d), cream: h(0xf6ead2), ink: h(0x2a1c22),
  orange: h(0xee7a1a), orangeDark: h(0xa84a12), gold: h(0xf2c230), plum: h(0xc2559b), iron: h(0x4d4650),
  coat: h(0x3557e0), coatDark: h(0x2338a0), scarf: h(0xfaf6ec), skin: h(0xc48558), hair: h(0x3a2030), trousers: h(0x272a4a), boots: h(0xe8dfcc), brass: h(0xd9a441),
  exit: h(0xfff3cf), stone: h(0x9ff5ea), white: [1, 1, 1],
};
export const MACHINE = [C.orange, C.gold, C.plum, C.orange, C.gold, C.plum];

// up, left (+z) and right (+x) are what sunlight does to each side of a block.
export const WORLDS = {
  landing: {
    stone: h(0xf3e3b4), stone2: h(0xd9c795), rock: h(0xc6b68c), wood: h(0x4d5a34), leaf: h(0x8aa83a), leaf2: h(0x5f8a3a),
    up: [1, 1, 1], left: [0.74, 0.7, 0.62], right: [0.4, 0.4, 0.45], back: [0.5, 0.5, 0.5], down: [0.3, 0.32, 0.36], shadow: [0.62, 0.68, 0.66],
    skyTop: h(0xc9e4dc), skyBot: h(0xb8cf86), fogY: [-6.5, -0.6], shaft: [0.95, 1, 0.85], shaftA: 0.1, water: h(0x7fc4a8), mote: h(0xfffbe0),
  },
  kelpwood: {
    stone: h(0xe6e0c8), stone2: h(0xc9c4ae), rock: h(0xa8a69c), wood: h(0x3c4a2a), leaf: h(0x76c41f), leaf2: h(0x3f8f2a),
    up: [1, 1, 0.98], left: [0.66, 0.65, 0.62], right: [0.34, 0.35, 0.39], back: [0.45, 0.45, 0.45], down: [0.24, 0.27, 0.27], shadow: [0.55, 0.6, 0.6],
    skyTop: h(0xdbe5da), skyBot: h(0x6f8a63), fogY: [-7, -1], shaft: [1, 1, 1], shaftA: 0.2, water: h(0x4f8f6a), mote: h(0xf4ffd8),
  },
  cisterns: {
    stone: h(0xdfe8c4), stone2: h(0xb9c39c), rock: h(0x5f8f90), wood: h(0xb4561a), leaf: h(0xd0c22e), leaf2: h(0x9a9a28),
    up: [1, 1, 1], left: [0.66, 0.6, 0.5], right: [0.3, 0.3, 0.32], back: [0.4, 0.45, 0.48], down: [0.16, 0.24, 0.28], shadow: [0.5, 0.62, 0.62],
    skyTop: h(0x3f8d94), skyBot: h(0x0d333c), fogY: [-6, -0.4], shaft: [0.75, 1, 0.98], shaftA: 0.16, water: h(0x1c8f98), mote: h(0xf8f6a8),
  },
  brineworks: {
    stone: h(0xeed08a), stone2: h(0xd2ab62), rock: h(0xc46a40), wood: h(0x5a3a34), leaf: h(0xf5e6c0), leaf2: h(0xe0b070),
    up: [1, 1, 1], left: [0.74, 0.62, 0.48], right: [0.42, 0.29, 0.27], back: [0.5, 0.45, 0.4], down: [0.34, 0.2, 0.18], shadow: [0.66, 0.56, 0.5],
    skyTop: h(0xffc454), skyBot: h(0xe08a14), fogY: [-6.5, -0.8], shaft: [1, 0.95, 0.6], shaftA: 0.17, water: h(0xf2a71f), mote: h(0xfff0b0),
  },
  belfry: {
    stone: h(0xf7dcd2), stone2: h(0xdcb8bc), rock: h(0xa884ac), wood: h(0x4a3560), leaf: h(0xe88fa0), leaf2: h(0x8c5a92),
    up: [1, 1, 1], left: [0.74, 0.62, 0.7], right: [0.37, 0.31, 0.47], back: [0.5, 0.45, 0.55], down: [0.24, 0.18, 0.34], shadow: [0.62, 0.55, 0.7],
    skyTop: h(0xf4a99c), skyBot: h(0x5d4a92), fogY: [-6.5, -0.6], shaft: [1, 0.85, 0.75], shaftA: 0.14, water: h(0x8a6ab0), mote: h(0xffe0d0),
  },
  chain: {
    stone: h(0xa9bfdc), stone2: h(0x8099c0), rock: h(0x5a6ea6), wood: h(0x2a2f5c), leaf: h(0x35e0d8), leaf2: h(0x1f8fb0),
    up: [1, 1, 1], left: [0.58, 0.6, 0.72], right: [0.27, 0.28, 0.42], back: [0.35, 0.38, 0.5], down: [0.14, 0.16, 0.3], shadow: [0.5, 0.55, 0.68],
    skyTop: h(0x2c3f86), skyBot: h(0x0a0f2a), fogY: [-6, -0.2], shaft: [0.5, 0.9, 1], shaftA: 0.1, water: h(0x16306a), mote: h(0x7ff5ee),
  },
};
