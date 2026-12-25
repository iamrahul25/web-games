// Landscapes, paints, tank bodies and the ten rivals. Change colors and difficulty here.
export const LANDS = [
  { id: 'allotment', name: 'Allotment', shape: 'hills', sky: ['#2f8fc4', '#8fd0dc', '#fbe9b8'], far: ['#8fc3bd', '#5fa08f', '#3c7c66'], sun: ['#fff6d2', 0.78, 0.2, 46], cloud: '#ffffff', style: 'trees', turf: '#58a03a', turfLight: '#93cf4e', ground: ['#7a4a2c', '#96603a', '#ae7b4b', '#80695a', '#584c4c'], stone: '#c2ab8c', gem: '#e9b44c', bed: '#3a3436', grav: 1 },
  { id: 'sandpit', name: 'Sandpit', shape: 'dunes', sky: ['#e8743b', '#f6b25e', '#fde4ae'], far: ['#e49a62', '#c9713f', '#a3502d'], sun: ['#fff3cf', 0.24, 0.3, 64], cloud: '#ffe9c4', style: 'mesas', turf: '#e8bd6c', turfLight: '#f9dc97', ground: ['#d59b50', '#c37d3e', '#a75c33', '#8a4530', '#5f3230'], stone: '#f0cf96', gem: '#3fa7a0', bed: '#3f2427', grav: 1 },
  { id: 'snowday', name: 'Snow Day', shape: 'peak', sky: ['#4b86ad', '#a4cfe0', '#f3eee6'], far: ['#bcd7e2', '#8fb6ca', '#6492ad'], sun: ['#ffffff', 0.66, 0.26, 34], cloud: '#f6fbff', style: 'pines', turf: '#e6f3fa', turfLight: '#ffffff', ground: ['#b9d6e6', '#8fb6cd', '#6b91ae', '#4f6f8c', '#394f69'], stone: '#dcebf3', gem: '#f07f5a', bed: '#26354a', grav: 1 },
  { id: 'lampglow', name: 'Lampglow', shape: 'valley', sky: ['#1c2a4a', '#8a4a63', '#f59a62'], far: ['#a05664', '#643f58', '#3b2d47'], sun: ['#ffd9a0', 0.5, 0.52, 70], cloud: '#c9707a', style: 'town', turf: '#3f8f78', turfLight: '#7fd0a4', ground: ['#7a4358', '#5f3650', '#4a2e4b', '#3a2843', '#2b213a'], stone: '#a8667a', gem: '#ffce6b', bed: '#17142a', grav: 1 },
  { id: 'layercake', name: 'Layer Cake', shape: 'steps', sky: ['#6fc6c0', '#bfe8d8', '#fff2dc'], far: ['#f7cdbf', '#f0a9a4', '#d97f8b'], sun: ['#ffe7ee', 0.2, 0.22, 40], cloud: '#ffffff', style: 'sweets', turf: '#f25f83', turfLight: '#ff9db0', ground: ['#fff0cf', '#f3cf90', '#8a4b36', '#f7dfae', '#6b3730'], stone: '#fffaf0', gem: '#d92b4b', bed: '#4a2628', grav: 1 },
  { id: 'rustmoon', name: 'Rust Moon', shape: 'canyon', sky: ['#150f1c', '#4a1f2c', '#b8523a'], far: ['#8e3f35', '#612b30', '#3d1f29'], sun: ['#f2c79a', 0.76, 0.2, 88], cloud: null, stars: 1, style: 'craters', turf: '#d8683f', turfLight: '#f79a5e', ground: ['#b04c33', '#93392d', '#732d2b', '#552529', '#3a1d25'], stone: '#e08a5e', gem: '#7fd8d0', bed: '#1b1019', grav: 0.55 },
  { id: 'cinder', name: 'Cinder Cone', shape: 'twin', sky: ['#241a22', '#6b2a26', '#ef6a2f'], far: ['#8c3228', '#57242a', '#341c25'], sun: ['#ffb35c', 0.34, 0.4, 40], cloud: '#5a3438', style: 'cones', turf: '#4a4048', turfLight: '#7d6d70', ground: ['#3c3238', '#54343a', '#743330', '#a23f2a', '#d0592a'], stone: '#6d5c60', gem: '#ffb43b', bed: '#ffa033', grav: 1 },
  { id: 'fen', name: 'Moonlit Fen', shape: 'flat', sky: ['#07202c', '#0f4a52', '#5fa08a'], far: ['#2c6d6a', '#1b4d52', '#11353f'], sun: ['#eef6dc', 0.7, 0.2, 48], cloud: '#1d565c', stars: 1, style: 'reeds', turf: '#5f9a4c', turfLight: '#a6d169', ground: ['#3d4a35', '#2f4038', '#28383a', '#203038', '#182630'], stone: '#6f8a72', gem: '#e6f58f', bed: '#0a161d', grav: 1 },
];
export const LAND = Object.fromEntries(LANDS.map(l => [l.id, l]));
export const SHAPES = [['any', 'Any shape'], ['hills', 'Hills'], ['valley', 'Valley'], ['peak', 'One peak'], ['twin', 'Two peaks'], ['steps', 'Steps'], ['canyon', 'Canyon'], ['dunes', 'Dunes'], ['flat', 'Flat']];

// body, dark, trim. `win` is the rival you must beat on the tour to get it.
export const PAINTS = [
  { id: 'red', name: 'Pillar box', c: ['#e0402f', '#9c2420', '#ffd34d'] },
  { id: 'blue', name: 'Harbor', c: ['#2f7fd1', '#1c4f8f', '#ffe9b0'] },
  { id: 'green', name: 'Garden gate', c: ['#3f9d57', '#23663b', '#f6e7b4'] },
  { id: 'yellow', name: 'Mustard', c: ['#f0b429', '#b0761a', '#7c2d1e'] },
  { id: 'cream', name: 'Milk van', c: ['#f3e6c8', '#b9a47c', '#cc3b32'], win: 1 },
  { id: 'teal', name: 'Swimming bath', c: ['#24a7a1', '#126a6c', '#fff1c9'], win: 2 },
  { id: 'pink', name: 'Seaside rock', c: ['#ff86a4', '#c14a70', '#ffffff'], win: 3 },
  { id: 'orange', name: 'Traffic cone', c: ['#ff7a2f', '#b84513', '#ffffff'], win: 4 },
  { id: 'violet', name: 'Plum jam', c: ['#8a4fb5', '#532a77', '#f7c948'], win: 5 },
  { id: 'steel', name: 'Biscuit tin', c: ['#a9b7c0', '#66757f', '#2f5fa8'], win: 6 },
  { id: 'lime', name: 'Tennis ball', c: ['#b6d935', '#74901a', '#274b2f'], win: 7 },
  { id: 'copper', name: 'Old penny', c: ['#c9764a', '#7f4027', '#8fe0c4'], win: 8 },
  { id: 'night', name: 'Coal scuttle', c: ['#37424d', '#1a2129', '#ff5a3c'], win: 9 },
  { id: 'gold', name: 'Trophy', c: ['#ffd24a', '#b57f12', '#fff7d6'], win: 10 },
];
export const PAINT = Object.fromEntries(PAINTS.map(p => [p.id, p]));
export const BODIES = [['tin', 'Tin'], ['bug', 'Bug'], ['boiler', 'Boiler'], ['loaf', 'Loaf'], ['duck', 'Duck']];

export const LEVELS = { easy: { name: 'Easy', skill: 0.12 }, medium: { name: 'Medium', skill: 0.5 }, hard: { name: 'Hard', skill: 0.82 }, ace: { name: 'Ace', skill: 1 } };
export const WINDS = { off: ['No wind', 0], breeze: ['Breeze', 55], gale: ['Gale', 130] };
export const EDGES = { open: 'Shells fly off', bounce: 'Shells bounce back', wrap: 'Shells wrap round' };

export const RIVALS = [
  { name: 'Pip', line: 'Is this end the front?', land: 'allotment', shape: 'hills', skill: 0.05, wind: 'off', body: 'tin', paint: 'cream' },
  { name: 'Marjorie', line: 'I brought sandwiches. You brought trouble.', land: 'sandpit', shape: 'dunes', skill: 0.2, wind: 'off', body: 'loaf', paint: 'teal' },
  { name: 'Gumdrop', line: 'Sticky ground, sticky end.', land: 'layercake', shape: 'steps', skill: 0.32, wind: 'off', body: 'duck', paint: 'pink' },
  { name: 'Sergeant Bolt', line: 'Eyes front. Shells also front.', land: 'snowday', shape: 'peak', skill: 0.42, wind: 'breeze', body: 'tin', paint: 'orange' },
  { name: 'Aunt Velvet', line: 'I never miss twice, dear.', land: 'lampglow', shape: 'valley', skill: 0.55, wind: 'breeze', body: 'bug', paint: 'violet' },
  { name: 'Clank', line: 'Oil level: fine. Mood: explosive.', land: 'cinder', shape: 'twin', skill: 0.64, wind: 'breeze', body: 'boiler', paint: 'steel' },
  { name: 'Reedy', line: 'The walls out here bounce. You will see.', land: 'fen', shape: 'flat', skill: 0.72, wind: 'off', edges: 'bounce', body: 'duck', paint: 'lime' },
  { name: 'Major Tarnish', line: 'Down is only a suggestion up here.', land: 'rustmoon', shape: 'canyon', skill: 0.8, wind: 'off', body: 'boiler', paint: 'copper' },
  { name: 'The Lamplighter', line: 'I put things out.', land: 'lampglow', shape: 'steps', skill: 0.9, wind: 'gale', body: 'bug', paint: 'night' },
  { name: 'Old Wind-Up', line: 'I taught them all. Badly, it seems.', land: 'cinder', shape: 'canyon', skill: 1, wind: 'gale', body: 'loaf', paint: 'gold' },
];
