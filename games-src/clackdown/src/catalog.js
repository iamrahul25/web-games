// Everything the shop sells. Pure data: the 3D and sound code reads these fields.
export const CATEGORIES = [
  { id: 'board', name: 'Keyboards', one: 'Keyboard', hint: 'What you hit' },
  { id: 'world', name: 'Worlds', one: 'World', hint: 'Where it happens' },
  { id: 'sound', name: 'Switches', one: 'Switch', hint: 'How it clacks' },
  { id: 'strike', name: 'Strikes', one: 'Strike', hint: 'How letters fly' },
  { id: 'finish', name: 'Finishers', one: 'Finisher', hint: 'How words die' },
  { id: 'type', name: 'Letters', one: 'Letters', hint: 'What you break' },
];
export const ITEMS = {
  board: [
    { id: 'slab', name: 'Stock Slab', blurb: 'Issued with the desk.', price: 0, shape: 'slab', cap: '#26262b', legend: '#ffffff', body: '#3a3a41', rough: .5 },
    { id: 'soda', name: 'Cream Soda', blurb: 'Beige, chunky, from 1986.', price: 150, shape: 'sculpt', cap: '#efe3c8', alt: '#8f7f6d', legend: '#3a2d22', body: '#cdbb98', rough: .7 },
    { id: 'faithful', name: 'Old Faithful', blurb: 'Round typewriter keys on brass stalks.', price: 400, shape: 'round', cap: '#17120e', legend: '#fff1d6', body: '#4a2618', ring: '#c99a4a', rough: .3 },
    { id: 'boba', name: 'Boba', blurb: 'Pastel pebbles with extra bounce.', price: 550, shape: 'pebble', caps: ['#ffb3c7', '#bfe8d4', '#ffe3a3', '#c9c3ff'], legend: '#47304a', body: '#fff4ee', rough: .25, squish: 1.8 },
    { id: 'brick', name: 'Brickboard', blurb: 'Studs up. Do not step on it.', price: 700, shape: 'brick', caps: ['#d92b2b', '#f5c518', '#1f7ae0', '#2aa84a'], legend: '#ffffff', body: '#7c8590', rough: .3 },
    { id: 'riot', name: 'RGB Riot', blurb: 'More colors, more words per minute. Probably.', price: 900, shape: 'sculpt', cap: '#101014', legend: '#ffffff', body: '#08080b', rough: .4, rgb: true },
    { id: 'ivory', name: 'Ivory', blurb: 'Eighty-eight keys, minus sixty.', price: 1100, shape: 'piano', cap: '#fbf8f0', alt: '#141414', legend: '#1a1a1a', altLegend: '#ffffff', body: '#160d0a', rough: .12 },
    { id: 'hive', name: 'Hive', blurb: 'Honeycomb caps. The bees are fine.', price: 1300, shape: 'hex', cap: '#f0a818', legend: '#2a1700', body: '#4a2b05', rough: .3 },
    { id: 'terminal', name: 'Root Access', blurb: 'Phosphor legends on dead-black plastic.', price: 1500, shape: 'slab', cap: '#050b07', legend: '#3dff88', body: '#0a140d', rough: .6, litLegend: true },
    { id: 'tesla', name: 'Tesla Deck', blurb: 'Every key arcs to its neighbors. Dry hands only.', price: 1700, shape: 'sculpt', cap: '#0c1226', legend: '#8feaff', body: '#141c38', rough: .3, litLegend: true, pulse: '#1fb6ff', arc: true },
    { id: 'jelly', name: 'Jelly', blurb: 'Wobbles for a while after you leave.', price: 1900, shape: 'pebble', caps: ['#ff3d6e', '#ff8b1f', '#36c95f', '#8a4dff'], legend: '#ffffff', body: '#f7e9f5', rough: .05, squish: 3, clear: true },
    { id: 'ghost', name: 'Ghostware', blurb: 'Frosted glass, barely there.', price: 2600, shape: 'sculpt', cap: '#d8f2ff', legend: '#0b2a3a', body: '#9fc3d3', rough: .08, clear: true, rgb: true },
    { id: 'bullion', name: 'Bullion', blurb: 'Solid gold. Terrible for your wrists.', price: 5000, shape: 'sculpt', cap: '#ffc53d', legend: '#4a2600', body: '#a86a0a', rough: .18, metal: 1 },
  ],
  // stages: five temperatures from cold to blazing, each [backdrop, glow behind the word, letter color]
  world: [
    { id: 'hotplate', name: 'Hot Plate', blurb: 'Starts yellow. Does not stay yellow.', price: 0, accent: '#ff3b14', core: '#ff5a1f', pattern: 'dots', ambient: null,
      stages: [['#f7c81e', '#ffe15a', '#2b2a30'], ['#ff9a1f', '#ffc14d', '#29262c'], ['#e8431f', '#ff7a3a', '#231a1f'], ['#4a0f2e', '#a81f3f', '#ffe9c9'], ['#1c0a3a', '#6a1fc2', '#fff3df']], confetti: ['#ff3b14', '#ffffff', '#1c0a3a', '#ffd21f'], root: 45, scale: 'minor', bpm: 104 },
    { id: 'press', name: 'Newsprint', blurb: 'Ink, paper, one angry red.', price: 200, accent: '#e0122f', core: '#e0122f', pattern: 'dots', ambient: 'scraps',
      stages: [['#e9e6df', '#faf8f3', '#1d1d1f'], ['#cfcbc2', '#f0ece2', '#1a1a1c'], ['#a19c93', '#d9d3c8', '#161618'], ['#2a2a2c', '#6d6a66', '#f4f1ea'], ['#0c0c0d', '#8f0f22', '#ffffff']], confetti: ['#ffffff', '#1d1d1f', '#e0122f'], root: 43, scale: 'dorian', bpm: 98 },
    { id: 'deep', name: 'Deep End', blurb: 'Sink a little further with every combo.', price: 450, accent: '#ffd23f', core: '#ffb52e', pattern: 'waves', ambient: 'bubbles',
      stages: [['#4cc9d6', '#a8f0ea', '#0c3a52'], ['#1fa0c0', '#6fe0e0', '#082f47'], ['#0f6a9a', '#38b4d6', '#e6fbff'], ['#08345f', '#1a7ab0', '#d5f6ff'], ['#03112e', '#0c4f9a', '#ffe38a']], confetti: ['#ffd23f', '#a8f0ea', '#ff6f61', '#ffffff'], root: 41, scale: 'major', bpm: 88 },
    { id: 'candy', name: 'Sugar Rush', blurb: 'Glossy, loud, bad for your teeth.', price: 600, accent: '#ff2e88', core: '#ffffff', pattern: 'rays', ambient: 'sprinkles', tints: ['#ff4d6d', '#ff9f1c', '#2ec4b6', '#9b5de5', '#3a86ff'], rough: .15,
      stages: [['#ffc2d9', '#ffe9f1', '#ff4d6d'], ['#ff9ec4', '#ffd6e6', '#ff4d6d'], ['#ff6fa8', '#ffb3cf', '#ff4d6d'], ['#7a2bbf', '#d65db1', '#ff4d6d'], ['#3a0ca3', '#b5179e', '#ff4d6d']], confetti: ['#ff4d6d', '#ff9f1c', '#2ec4b6', '#ffffff', '#9b5de5'], root: 48, scale: 'major', bpm: 118 },
    { id: 'grove', name: 'Moss Garden', blurb: 'Stone letters. Falling petals. Loud keyboard.', price: 800, accent: '#ff6f91', core: '#ffc2d1', pattern: 'rings', ambient: 'petals', rough: .95,
      stages: [['#c7d8a8', '#eef4d8', '#4b5548'], ['#9dbb7c', '#dbe8b8', '#434d41'], ['#5f8a5a', '#aecb8a', '#263026'], ['#23483c', '#5a8f6b', '#f1f4e4'], ['#0e241f', '#2f6b57', '#ffe3ea']], confetti: ['#ff6f91', '#ffc2d1', '#ffffff', '#8fbf6a'], root: 45, scale: 'penta', bpm: 80 },
    { id: 'arcade', name: 'Coin-Op', blurb: 'The carpet glows. You can smell the popcorn.', price: 1000, accent: '#19f0ff', core: '#ff2bd6', pattern: 'grid', ambient: 'pixels', metal: .6, rough: .25,
      stages: [['#120a2e', '#2b1a6b', '#e8e4ff'], ['#1a0a3c', '#47209a', '#e8e4ff'], ['#2a0a4a', '#7a1fb0', '#f4e4ff'], ['#3a0648', '#c21f9a', '#ffe4fb'], ['#0a1a4a', '#0fb5d6', '#ffffff']], confetti: ['#19f0ff', '#ff2bd6', '#fff23d', '#ffffff'], root: 40, scale: 'minor', bpm: 124 },
    { id: 'frost', name: 'Cold Snap', blurb: 'Letters of ice. They crack beautifully.', price: 1300, accent: '#2b6bff', core: '#d9fbff', pattern: 'none', ambient: 'snow', rough: .08, ice: true,
      stages: [['#d7e8f2', '#ffffff', '#6fb4d8'], ['#b4d4e8', '#f0faff', '#5aa6d2'], ['#7fb2d6', '#d3edfa', '#2f7fb8'], ['#1f4a7a', '#5fa3d6', '#cfeeff'], ['#081a3a', '#2bd6b4', '#e4fbff']], confetti: ['#ffffff', '#9fdcff', '#2b6bff'], root: 47, scale: 'dorian', bpm: 92 },
    { id: 'storm', name: 'Storm Cell', blurb: 'Lightning behind the letters. More of it as you heat up.', price: 1500, accent: '#ffe52e', core: '#5fe0ff', pattern: 'bolts', ambient: 'sparks', metal: .35, rough: .3,
      stages: [['#0b1129', '#24458f', '#dcecfb'], ['#0b1036', '#2a4fc0', '#e2f0ff'], ['#110b42', '#4534d6', '#e9ecff'], ['#0d0530', '#5f22cf', '#e6f4ff'], ['#03061a', '#1266d6', '#e0f8ff']], confetti: ['#ffe52e', '#5fe0ff', '#ffffff', '#7a35ff'], root: 40, scale: 'dorian', bpm: 128 },
    { id: 'forge', name: 'Forge', blurb: 'Basalt outside, lava inside.', price: 1700, accent: '#ff8a1f', core: '#ff6a00', pattern: 'embers', ambient: 'embers', rough: .9,
      stages: [['#3a2f2e', '#7a5a4a', '#171314'], ['#3a2320', '#a85a34', '#171213'], ['#3a1612', '#d6541f', '#140f10'], ['#2a0a08', '#ff5a14', '#120c0d'], ['#1a0404', '#ffa01f', '#100a0a']], confetti: ['#ff6a00', '#ffd21f', '#3a1612'], root: 38, scale: 'minor', bpm: 96 },
    { id: 'orbit', name: 'Low Orbit', blurb: 'Nobody can hear you clack.', price: 2200, accent: '#b6ff3d', core: '#b6ff3d', pattern: 'stars', ambient: 'dust', metal: .3, rough: .4,
      stages: [['#0a0d18', '#1f2a4a', '#e9edf7'], ['#0a1024', '#22407a', '#e9edf7'], ['#120c30', '#4a2fa0', '#f0ebff'], ['#1c0830', '#8a2fb0', '#ffeefd'], ['#05140f', '#1fa06a', '#f2ffe0']], confetti: ['#b6ff3d', '#ffffff', '#7a5cff'], root: 43, scale: 'lydian', bpm: 90 },
    { id: 'vault', name: 'The Vault', blurb: 'Gold letters, black velvet, no witnesses.', price: 4000, accent: '#ffcf4a', core: '#fff0b0', pattern: 'rays', ambient: 'dust', metal: 1, rough: .22,
      stages: [['#14110d', '#3a2f1a', '#ffc53d'], ['#17110a', '#4a3a1c', '#ffc53d'], ['#1a0c08', '#5a3018', '#ffcc4d'], ['#1a0610', '#6a1a2c', '#ffd466'], ['#0c0416', '#56186a', '#ffe08a']], confetti: ['#ffcf4a', '#ffffff', '#8a5f14'], root: 46, scale: 'dorian', bpm: 100 },
  ],
  sound: [
    { id: 'thock', name: 'Thock', blurb: 'Deep, lubed, slightly smug.', price: 0 },
    { id: 'clicky', name: 'Office Menace', blurb: 'Loud blue switches. HR has been told.', price: 120 },
    { id: 'typewriter', name: 'Carriage Return', blurb: 'Steel arms, and a bell on every word.', price: 300 },
    { id: 'bubble', name: 'Bubble Wrap', blurb: 'One pop per letter, forever.', price: 500 },
    { id: 'kalimba', name: 'Thumb Piano', blurb: 'Every word plays a little tune.', price: 700 },
    { id: 'drums', name: 'Drum Kit', blurb: 'Bottom row kicks, home row snares, top row hats.', price: 900 },
    { id: 'arcade', name: 'Eight Bit', blurb: 'Square waves and no regrets.', price: 1100 },
    { id: 'tesla', name: 'Tesla Coil', blurb: 'A crackle, a hum, a faint smell of ozone.', price: 1200 },
    { id: 'marble', name: 'Marble Run', blurb: 'Glass on wood, rolling uphill.', price: 1400 },
    { id: 'choir', name: 'Tiny Choir', blurb: 'They have been practicing.', price: 2000 },
  ],
  strike: [
    { id: 'comet', name: 'Comet', blurb: 'The key fires its own letter.', price: 0 },
    { id: 'paint', name: 'Paintball', blurb: 'Leaves a mess on purpose.', price: 250 },
    { id: 'bolt', name: 'Live Wire', blurb: 'Lightning from keycap to letter.', price: 500 },
    { id: 'saw', name: 'Sawblade', blurb: 'Curves in from the side, spinning.', price: 750 },
    { id: 'rocket', name: 'Rocket Mail', blurb: 'Up, over, and down on its head.', price: 1000 },
    { id: 'hammer', name: 'Whack', blurb: 'A mallet for every mistake it has not made.', price: 1400 },
    { id: 'laser', name: 'Red Pen', blurb: 'A cutting beam with strong opinions.', price: 1800 },
    { id: 'pixel', name: 'Bit Stream', blurb: 'A swarm of cubes that knows where to go.', price: 2400 },
  ],
  finish: [
    { id: 'slam', name: 'Slam', blurb: 'Everything falls down at once.', price: 0 },
    { id: 'blast', name: 'Blast', blurb: 'Chunks go everywhere, including at you.', price: 300 },
    { id: 'float', name: 'Zero G', blurb: 'Gravity gives up. So does the word.', price: 550 },
    { id: 'party', name: 'Party Popper', blurb: 'The word was confetti all along.', price: 800 },
    { id: 'freeze', name: 'Flash Freeze', blurb: 'One cold beat of silence, then glass.', price: 1100 },
    { id: 'overload', name: 'Overload', blurb: 'The pieces arc, then the fuse goes.', price: 1300 },
    { id: 'twister', name: 'Twister', blurb: 'Picks up the pieces. Does not return them.', price: 1500 },
    { id: 'hole', name: 'Black Hole', blurb: 'Eats the word, burps a shockwave.', price: 2200 },
    { id: 'fireworks', name: 'Finale', blurb: 'Every piece is a rocket.', price: 3000 },
  ],
  type: [
    { id: 'archivo-black', name: 'Heavyweight', blurb: 'Plain, wide and very breakable.', price: 0 },
    { id: 'titan-one', name: 'Marshmallow', blurb: 'Round and full of air.', price: 250 },
    { id: 'alfa-slab-one', name: 'Wanted', blurb: 'Slab serifs off a saloon poster.', price: 450 },
    { id: 'bungee', name: 'Shopfront', blurb: 'Signage with good posture.', price: 700 },
    { id: 'black-ops-one', name: 'Crate', blurb: 'Stenciled, dropped by parachute.', price: 1000 },
    { id: 'press-start-2p', name: 'Blocky', blurb: 'Eight pixels tall and proud.', price: 1400 },
  ],
};
// Complete looks that belong together. Buying one buys whatever pieces are still missing.
const look = (board, world, sound, strike, finish, type) => ({ board, world, sound, strike, finish, type });
export const SETS = [
  { id: 'stock', name: 'Out of the Box', blurb: 'How it all looked on day one.', look: look('slab', 'hotplate', 'thock', 'comet', 'slam', 'archivo-black'), words: ['FRESH', 'CLEAN', 'START'] },
  { id: 'volt', name: 'High Voltage', blurb: 'Arcing keys, lightning, crackle. Fully electric.', look: look('tesla', 'storm', 'tesla', 'bolt', 'overload', 'black-ops-one'), words: ['VOLT', 'SURGE', 'SHOCK', 'STORM'] },
  { id: 'pressday', name: 'Press Day', blurb: 'Typewriter, newsprint, a bell on every word.', look: look('faithful', 'press', 'typewriter', 'hammer', 'slam', 'alfa-slab-one'), words: ['EXTRA', 'PRINT', 'SCOOP', 'INK'] },
  { id: 'sugar', name: 'Sugar High', blurb: 'Jelly keys, candy letters, bubble pops.', look: look('jelly', 'candy', 'bubble', 'paint', 'party', 'titan-one'), words: ['CANDY', 'YUM', 'FIZZ', 'SWEET'] },
  { id: 'tide', name: 'Tide Pool', blurb: 'Pastel pebbles under warm water.', look: look('boba', 'deep', 'marble', 'comet', 'float', 'titan-one'), words: ['WAVE', 'FLOAT', 'SHELL', 'DRIFT'] },
  { id: 'sunday', name: 'Slow Sunday', blurb: 'Piano keys, thumb piano, falling petals.', look: look('ivory', 'grove', 'kalimba', 'comet', 'twister', 'archivo-black'), words: ['PETAL', 'BREEZE', 'QUIET', 'MOSS'] },
  { id: 'coin', name: 'Insert Coin', blurb: 'RGB, square waves and blocky letters.', look: look('riot', 'arcade', 'arcade', 'pixel', 'fireworks', 'press-start-2p'), words: ['READY', 'GO', 'BONUS', 'WIN'] },
  { id: 'zero', name: 'Absolute Zero', blurb: 'Frosted glass, ice letters, one cold laser.', look: look('ghost', 'frost', 'marble', 'laser', 'freeze', 'bungee'), words: ['FROST', 'ICE', 'SHIVER', 'SNOW'] },
  { id: 'metal', name: 'Heavy Metal', blurb: 'Lava, rockets and a drum kit under your fingers.', look: look('hive', 'forge', 'drums', 'rocket', 'blast', 'black-ops-one'), words: ['LAVA', 'IRON', 'RIFF', 'LOUD'] },
  { id: 'far', name: 'Far Side', blurb: 'Green phosphor, distant voices, a black hole.', look: look('terminal', 'orbit', 'choir', 'saw', 'hole', 'bungee'), words: ['ORBIT', 'MOON', 'STAR', 'VOID'] },
  { id: 'money', name: 'Old Money', blurb: 'Gold on gold. A choir, naturally.', look: look('bullion', 'vault', 'choir', 'hammer', 'fireworks', 'alfa-slab-one'), words: ['GOLD', 'RICH', 'VAULT', 'LUXE'] },
];
export const SET_DISCOUNT = 0.2;
export const TABS = [{ id: 'set', name: 'Sets', hint: 'Everything at once' }, ...CATEGORIES];
export const listOf = (cat) => (cat === 'set' ? SETS : ITEMS[cat]);
export const partsOf = (cat, id) => (cat === 'set' ? SETS.find(s => s.id === id)?.look : item(cat, id) && { [cat]: id }) || null;
export const DEFAULTS = Object.fromEntries(CATEGORIES.map(c => [c.id, ITEMS[c.id][0].id]));
export const item = (cat, id) => ITEMS[cat]?.find(i => i.id === id) || null;
export const TOTAL_ITEMS = Object.values(ITEMS).flat().length;
