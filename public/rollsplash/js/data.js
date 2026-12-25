// Everything the player can unlock. Change names, colors and prices here.
const c = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const b = (id, name, kind, price, c1, c2, c3 = c2, face = false) => ({ id, name, kind, price, c1: c(c1), c2: c(c2), c3: c(c3), face });

// kind = pattern number in BALL_FS. face: the ball turns its front to the player when it rests.
export const BALLS = [
  b('soccer', 'Soccer ball', 0, 0, '#ffffff', '#15151a', '#9a9aa6'),
  b('basket', 'Basketball', 1, 150, '#f0802a', '#2a1710'),
  b('tennis', 'Tennis ball', 2, 200, '#d6f03a', '#ffffff'),
  b('beach', 'Beach ball', 4, 250, '#ffffff', '#ff4f6d', '#2bb7f0'),
  b('baseball', 'Baseball', 5, 300, '#fbf6ea', '#d8232f'),
  b('volley', 'Volleyball', 6, 350, '#ffe14a', '#2f6fe0', '#ffffff'),
  b('eight', 'Eight ball', 3, 400, '#17171d', '#ffffff', '#17171d', true),
  b('orange', 'Orange', 8, 450, '#ff9a1f', '#e87400', '#4f9a2c'),
  b('cherry', 'Cherry', 9, 500, '#d3102f', '#7c0019', '#5a8f2c'),
  b('melon', 'Watermelon', 7, 600, '#7fd04a', '#1f6d2b', '#dff59a'),
  b('berry', 'Strawberry', 25, 650, '#f0233f', '#ffe27a', '#4fae35'),
  b('kiwi', 'Kiwi slice', 26, 700, '#8fd336', '#f4f7cf', '#2a2412'),
  b('pumpkin', 'Pumpkin', 27, 750, '#ff8a1a', '#b84a00', '#46702a'),
  b('smiley', 'Smiley', 18, 800, '#ffd42a', '#3a2408', '#ff7d6b', true),
  b('lady', 'Ladybug', 19, 900, '#ee2b2b', '#17131a', '#ffffff'),
  b('cookie', 'Choc-chip', 20, 950, '#d99a55', '#4a2412', '#f0c083'),
  b('yarn', 'Yarn ball', 21, 1000, '#ff7fb2', '#c23a78', '#ffd0e2'),
  b('eye', 'Eyeball', 14, 1200, '#ffffff', '#2f9be8', '#d92e3a', true),
  b('moon', 'Moon', 12, 1300, '#d9d9df', '#8f8f9c', '#ffffff'),
  b('earth', 'Earth', 10, 1500, '#1f7ae0', '#3fae4a', '#ffffff'),
  b('jupiter', 'Gas giant', 11, 1600, '#e8b98a', '#a8603a', '#fff0d8'),
  b('marble', 'Glass marble', 13, 1800, '#bfeaff', '#1a7bff', '#ff5a9e'),
  b('ice', 'Ice crystal', 24, 2000, '#c9f1ff', '#66bdf2', '#ffffff'),
  b('jelly', 'Jelly bubble', 22, 2200, '#8effc4', '#17c98a', '#ffffff'),
  b('disco', 'Disco ball', 15, 2600, '#e6ecff', '#8a7bff', '#ff7de0'),
  b('magma', 'Magma core', 17, 3000, '#2a1210', '#ff5a14', '#ffd34a'),
  b('gold', 'Solid gold', 16, 4000, '#ffc531', '#a35a00', '#fff4b8'),
  b('hole', 'Black hole', 23, 5000, '#05030d', '#a14bff', '#ffb35a'),
];

// kind = branch in LIQUID (shaders.js). bits = colors of the flying droplets, shape = what flies.
const l = (id, name, kind, price, c1, c2, c3, glow, bits, shape = 'blob', extra = 0) =>
  ({ id, name, kind, price, c1: c(c1), c2: c(c2), c3: c(c3), glow: c(glow), bits: bits.map(c), shape, extra });
export const LIQUIDS = [
  l('lava', 'Lava', 0, 0, '#701004', '#ff3412', '#3f0600', '#ff7a10', ['#ffc21a', '#ff8a14', '#f2561c']),
  l('water', 'Water splash', 1, 150, '#0f8fe8', '#a8f0ff', '#0a5fc4', '#8fe8ff', ['#e2fbff', '#7fd8ff', '#36a9f5'], 'drop'),
  l('cherry', 'Cherry juice', 2, 250, '#b3062b', '#ff4668', '#6d0018', '#ff6f86', ['#ff3d5e', '#c80f34', '#ff8fa0'], 'drop', 1),
  l('orange', 'Orange squeeze', 2, 300, '#ff8e0c', '#ffc94a', '#e06400', '#ffd86a', ['#ffb52b', '#ff8a0c', '#ffe08a'], 'drop', 2),
  l('slime', 'Lime slime', 8, 400, '#4cc41c', '#c8ff5a', '#1f7d12', '#d8ff70', ['#a5f53a', '#5fd522', '#e4ff9a']),
  l('honey', 'Honey', 9, 500, '#f0980a', '#ffd95a', '#b85c00', '#ffe27a', ['#ffc62e', '#f09a10', '#ffe899']),
  l('melon', 'Watermelon crush', 10, 600, '#f5334f', '#ff7f8c', '#2c9b3a', '#ff9aa4', ['#ff5269', '#ff9aa4', '#2b1a14'], 'drop'),
  l('choc', 'Melted chocolate', 3, 700, '#5a2c14', '#a3622f', '#34160a', '#c98748', ['#7d4320', '#4a2210', '#b67a45']),
  l('milk', 'Strawberry milk', 3, 750, '#ff9dbd', '#fff2f5', '#f2719c', '#ffd6e4', ['#ffc3d6', '#ffffff', '#ff8db3']),
  l('grape', 'Grape soda', 11, 850, '#6d1fb8', '#c58bff', '#3f0c78', '#d9a8ff', ['#a65bf0', '#e0c0ff', '#7a2ccc'], 'bubble'),
  l('kiwi', 'Kiwi smoothie', 12, 950, '#86c92a', '#d8f08a', '#2a2412', '#e4ff9a', ['#a8e040', '#e2f7a0', '#2a2412']),
  l('ink', 'Midnight ink', 3, 1100, '#14163a', '#4a55c9', '#070818', '#6d7cff', ['#2a2f80', '#14163a', '#6d7cff'], 'drop'),
  l('acid', 'Toxic waste', 8, 1300, '#0fae8a', '#7dffcf', '#05503f', '#7dffcf', ['#38f0b4', '#0fae8a', '#d0fff0'], 'bubble'),
  l('ice', 'Frozen slush', 13, 1500, '#7fd4f7', '#ffffff', '#3f9ada', '#e8fbff', ['#ffffff', '#b8ecff', '#6cc8f5'], 'shard'),
  l('mercury', 'Mercury', 4, 1900, '#9aa3b5', '#ffffff', '#3b4152', '#e8eeff', ['#ffffff', '#b9c2d4', '#7b8498']),
  l('gold', 'Liquid gold', 4, 2400, '#f2a50c', '#fff3b0', '#8a4a00', '#ffe27a', ['#ffd84a', '#f2a50c', '#fff3b0']),
  l('plasma', 'Plasma', 6, 2800, '#2a0a6b', '#5af0ff', '#ff3de0', '#b07bff', ['#5af0ff', '#ff6df0', '#ffffff'], 'spark'),
  l('rainbow', 'Rainbow river', 7, 3200, '#ff4d6d', '#ffd23d', '#3dbbff', '#ffffff', ['#ff4d6d', '#ffd23d', '#3dd67a', '#3dbbff', '#a45bff']),
  l('galaxy', 'Liquid galaxy', 5, 4000, '#1a0b45', '#e05bff', '#2f7bff', '#c79bff', ['#ffffff', '#c79bff', '#6fb4ff'], 'star'),
];

const p = (id, name, price, hex, light, dark) => l('c-' + id, name, 14, price, hex, light, dark, light, [hex, light, dark]);
export const COLORS = [
  p('red', 'Poppy', 50, '#f2303c', '#ff8a8f', '#b01020'), p('coral', 'Coral', 50, '#ff6f52', '#ffb39e', '#cf4327'),
  p('tang', 'Tangerine', 50, '#ff9416', '#ffc87a', '#cc6800'), p('sun', 'Sunshine', 50, '#ffd01f', '#ffed9a', '#d69a00'),
  p('leaf', 'Leaf', 50, '#36b84a', '#8fe39b', '#1b7f2e'), p('mint', 'Mint', 50, '#38d6ac', '#a8f5df', '#149b79'),
  p('sky', 'Sky', 50, '#35b4ff', '#a3deff', '#0f7ac4'), p('royal', 'Royal blue', 50, '#3556f0', '#93a8ff', '#1b30b0'),
  p('violet', 'Violet', 50, '#8a4df5', '#c9abff', '#5a20bd'), p('pink', 'Bubblegum', 50, '#ff64ae', '#ffb8da', '#cc2f7c'),
  p('white', 'Snow white', 100, '#f3f5fa', '#ffffff', '#b9c1d3'), p('black', 'Licorice', 100, '#2b2b36', '#6f6f86', '#0f0f16'),
];

// wall/floor = pattern numbers in STATIC_FS. ui = button color, ink = level text, sky = page color.
const t = (id, name, price, wall, floor, a, b2, side, f1, f2, ui, ink, air = '', extra = {}) =>
  ({ id, name, price, wall, floor, a: c(a), b: c(b2), side: c(side), f1: c(f1), f2: c(f2), ui, ink, sky: a, air, ...extra });
export const THEMES = [
  t('hedge', 'Hedge garden', 0, 0, 0, '#b7fb3a', '#8bcf1f', '#437a02', '#54494f', '#483e44', '#4c2a12', '#4c2a12'),
  t('beach', 'Sunny beach', 300, 2, 1, '#ffe0a0', '#f0c06c', '#b97a34', '#2f8f9c', '#2a8491', '#7a4316', '#7a4316'),
  t('snow', 'Snow day', 400, 1, 0, '#f2faff', '#cfe6f7', '#7ba6cc', '#3f5877', '#374e6b', '#274a78', '#274a78', 'snow'),
  t('sakura', 'Cherry blossom', 550, 0, 2, '#ffb9d2', '#f58cb3', '#a8436e', '#5b4652', '#503c48', '#7a2348', '#7a2348', 'petal'),
  t('autumn', 'Autumn woods', 650, 0, 2, '#ffb02e', '#ea7a1c', '#8a3808', '#4f4038', '#44362f', '#5c2408', '#5c2408', 'leaf'),
  t('candy', 'Candy land', 800, 3, 1, '#ff9fd0', '#ff7fbe', '#b5397e', '#fff1dc', '#ffe3bf', '#8a1f5c', '#8a1f5c', '', { light: 1 }),
  t('choc', 'Chocolate bar', 900, 8, 0, '#8a4a22', '#6c3414', '#35160a', '#f2dcb8', '#e6cba0', '#2f1407', '#ffe9c9', '', { light: 1 }),
  t('ruins', 'Mossy ruins', 1100, 4, 0, '#b9b6a4', '#7fa04a', '#55523f', '#3f4a44', '#36403a', '#3a3a28', '#33331f'),
  t('reef', 'Coral reef', 1300, 7, 1, '#2fc8d0', '#1495b0', '#0a4f78', '#0f3a5c', '#0d3352', '#07395c', '#053353', 'bubble'),
  t('sky', 'Cloud nine', 1500, 6, 1, '#ffffff', '#dfeaff', '#8fa8e0', '#4a7fe0', '#4376d6', '#3d5cc0', '#3d5cc0'),
  t('volcano', 'Volcano', 1800, 5, 0, '#4a3a3c', '#ff5a1a', '#1c1214', '#2a2224', '#221b1d', '#b8330c', '#ffd9b8', 'ember'),
  t('neon', 'Neon city', 2400, 9, 3, '#151031', '#ff3dc8', '#3a1470', '#0d0a22', '#2fe6ff', '#e0279e', '#9af4ff', 'spark'),
];

// Trails: what streams off the ball, on top of the liquid's own droplets.
const r = (id, name, price, cone, shapes, cols, add = false) => ({ id, name, price, cone: c(cone), shapes, cols: cols.map(c), add });
export const TRAILS = [
  r('comet', 'Comet', 0, '#ffffff', [], ['#ffffff']),
  r('stars', 'Starburst', 200, '#ffe27a', ['star'], ['#ffd42a', '#fff3b0', '#ffb02e']),
  r('hearts', 'Hearts', 300, '#ff9ac0', ['heart'], ['#ff4d7d', '#ff8fb0', '#ffc3d6']),
  r('bubbles', 'Bubbles', 400, '#c8f4ff', ['bubble'], ['#ffffff', '#b8ecff']),
  r('petals', 'Petals', 500, '#ffd0e2', ['petal'], ['#ffb0cf', '#ffffff', '#ff8fba']),
  r('notes', 'Music notes', 650, '#d9b8ff', ['note'], ['#8a4df5', '#ff64ae', '#35b4ff']),
  r('snow', 'Snowflakes', 800, '#e8fbff', ['flake'], ['#ffffff', '#c9f1ff']),
  r('fire', 'Fire', 1000, '#ffb02e', ['flame', 'glow'], ['#ffd34a', '#ff8a14', '#ff4a14'], true),
  r('confetti', 'Confetti', 1200, '#ffffff', ['confetti'], ['#ff4d6d', '#ffd23d', '#3dd67a', '#3dbbff', '#a45bff']),
  r('volt', 'Lightning', 1600, '#9af4ff', ['bolt', 'glow'], ['#ffffff', '#7df0ff', '#ffe95a'], true),
  r('rainbow', 'Rainbow', 2000, '#ffffff', ['blob'], ['#ff4d6d', '#ffa53d', '#ffe23d', '#3dd67a', '#3dbbff', '#a45bff']),
  r('magic', 'Pixie dust', 2600, '#ffd0ff', ['sparkle', 'glow'], ['#ffffff', '#ffb0ff', '#b8c8ff', '#fff3b0'], true),
];
TRAILS.find(x => x.id === 'rainbow').cone = [1, .9, 1];

export const TABS = [
  { id: 'ball', name: 'Balls', items: BALLS }, { id: 'liquid', name: 'Liquids', items: LIQUIDS },
  { id: 'color', name: 'Colors', items: COLORS, slot: 'liquid' }, { id: 'theme', name: 'Themes', items: THEMES },
  { id: 'trail', name: 'Effects', items: TRAILS },
];
export const PRICE_GUN = 200, PRICE_HINT = 400;
export const find = (slot, id) => (slot === 'liquid' ? [...LIQUIDS, ...COLORS] : TABS.find(x => x.id === slot).items).find(x => x.id === id);

// The treasure above the level number: five levels fill one in. d = path in a 120 x 90 box.
export const FIGURES = [
  { name: 'Lucky boot', d: 'M34 6h40q6 0 5 7l-4 26q22 6 30 14 7 7 5 19H26q-5 0-4-6l8-52q1-8 4-8zM22 76h90v6q0 5-6 5H28q-6 0-6-5z' },
  { name: 'Royal crown', d: 'M14 24l22 20 24-36 24 36 22-20-9 46H23zM22 74h76v8q0 5-5 5H27q-5 0-5-5z' },
  { name: 'Cool cat', d: 'M28 87q-8-30 8-46-6-20 0-35l16 12h16L84 6q6 15 0 35 10 8 11 24 2-14 11-14 8 0 6 9-5 27-24 27z' },
  { name: 'Moon rocket', d: 'M60 2q22 18 20 46l14 16v18L76 72H44L26 82V64l14-16Q38 20 60 2zM48 76h24l-12 13z' },
  { name: 'Winner cup', d: 'M34 4h52v8h20q2 32-24 36-6 10-16 13v10h16q6 0 6 6v10H32V77q0-6 6-6h16V61q-10-3-16-13Q12 44 14 12h20zM24 21q1 13 11 17-2-8-1-17zm72 0H86q1 9-1 17 10-4 11-17z' },
  { name: 'Birthday cake', d: 'M57 4q8 7 3 13v11h22q8 0 8 8v14h8q8 0 8 8v24q0 5-5 5H19q-5 0-5-5V58q0-8 8-8h8V36q0-8 8-8h16V17q-5-6 3-13z' },
  { name: 'Happy whale', d: 'M12 52q4-32 42-32 32 0 40 26 10-2 10-20-10-2-12-14 12 0 17 8 5-8 9-8 0 14-8 18 2 54-52 57-46 1-46-35z' },
];
