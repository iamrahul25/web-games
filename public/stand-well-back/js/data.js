// Kits, orders, ranks, venues, balls. Every number a designer would want to change that is not in table.js or shells.js.

export const RULES = {
  balls: 3,
  saveTime: 18,             // seconds of ball saver from the moment the ball reaches the table
  barrageEvery: 3,          // shells for the first barrage; one more each time after
  barrageBalls: 3,
  barrageSave: 11,
  salvoLoad: 3,             // star hits that load the mortar for each salvo
  crowdMax: 10,
  encoreAt: 6,              // crowd level that earns an extra ball, once a show
  comboTime: 7,             // seconds to hit the other ramp
};

// One is chosen before each ball. `mods` is merged into the show's mods; numbers add up, true switches on.
export const KITS = [
  { id: 'fuse', name: 'Long Fuse', text: 'The ball saver lasts 15 seconds longer.', rank: 1, mods: { saveTime: 15 } },
  { id: 'powder', name: 'Coarse Powder', text: 'Bumpers and the wheel pack double powder.', rank: 1, mods: { powder: 1 } },
  { id: 'magnet', name: 'Lodestone', text: 'The mortar pulls nearby balls in.', rank: 1, mods: { magnet: true } },
  { id: 'post', name: 'Middle Post', text: 'A rubber post stands between the flippers.', rank: 1, mods: { post: true } },
  { id: 'mix', name: 'Ready Mix', text: 'Every new shell starts with two stars of one color.', rank: 1, mods: { mix: true } },
  { id: 'loyal', name: 'Loyal Crowd', text: 'Nobody leaves when you lose a ball.', rank: 1, mods: { loyal: true } },
  { id: 'dry', name: 'Dry Matches', text: 'Lose a ball and your shell is kept, not spoiled.', rank: 2, mods: { dry: true } },
  { id: 'springs', name: 'Side Springs', text: 'Each outlane throws the ball back, once per ball.', rank: 3, mods: { springs: true } },
  { id: 'third', name: 'Third Flipper', text: 'A small flipper on the right wall.', rank: 4, mods: { third: true } },
  { id: 'pair', name: 'Matched Pair', text: 'Every shell fires twice. The second pays half.', rank: 5, mods: { pair: true } },
  { id: 'purist', name: 'Purist', text: 'Shells of a single color pay three times as much.', rank: 6, mods: { purist: true } },
  { id: 'bats', name: 'Long Bats', text: 'Flippers are longer and the gap is smaller.', rank: 7, mods: { bats: true } },
  { id: 'flat', name: 'Flat Table', text: 'The ball rolls slower. More time to aim.', rank: 8, mods: { flat: true } },
  { id: 'two', name: 'Two at Once', text: 'A second ball follows each one out.', rank: 9, mods: { two: true } },
  { id: 'magpie', name: 'Magpie', text: 'Every 8th bumper hit packs a white star.', rank: 10, mods: { magpie: true } },
  { id: 'soon', name: 'Impatient', text: 'Each barrage comes one shell sooner.', rank: 11, mods: { soon: 1 } },
  { id: 'cheer', name: 'Cheerleader', text: 'The crowd grows by one more with every good shell.', rank: 12, mods: { cheer: 1 } },
  { id: 'spare', name: 'Spare Ball', text: 'One more ball tonight.', rank: 13, mods: { spare: true } },
];
export const KIT = Object.fromEntries(KITS.map((k) => [k.id, k]));

export const VENUES = [
  { id: 'harbour', name: 'Harbor', rank: 1, rule: 'A mild summer night. No house rules.', mods: {}, tune: 'ode' },
  { id: 'winter', name: 'Winter Fair', rank: 4, rule: 'On the ice. The ball rolls slower and white stars pay more.', mods: { flat: true, colour: 'white' }, tune: 'syne' },
  { id: 'carnival', name: 'Carnival', rank: 8, rule: 'Barrages come a shell sooner, but the ball saver is short.', mods: { soon: 1, saveTime: -7 }, tune: 'cancan' },
  { id: 'palace', name: 'Palace Lake', rank: 12, rule: 'Everything pays double, but only shells they have not seen tonight bring more people.', mods: { pay: 2, snob: true }, tune: 'saints' },
];
export const VENUE = Object.fromEntries(VENUES.map((v) => [v.id, v]));

export const BALLS = [
  { id: 'steel', name: 'Steel', rank: 1 }, { id: 'brass', name: 'Brass', rank: 2 }, { id: 'marble', name: 'Glass Marble', rank: 3 },
  { id: 'ember', name: 'Ember', rank: 5 }, { id: 'humbug', name: 'Humbug', rank: 6 }, { id: 'jade', name: 'Jade', rank: 7 },
  { id: 'moon', name: 'Moon', rank: 10 }, { id: 'mirror', name: 'Mirror Ball', rank: 14 },
];

export const RANKS = [
  ['Bystander', 0], ['Sparkler Holder', 2], ['Bucket of Sand', 5], ['Match Keeper', 9], ['Fuse Trimmer', 14], ['Star Roller', 20], ['Tube Loader', 27], ['Shell Packer', 35],
  ['Second Firer', 44], ['First Firer', 54], ['Barge Captain', 65], ['Display Master', 77], ['Toast of the Town', 90], ['Royal Pyrotechnist', 101], ['Stand Well Back', 113],
].map(([name, need], i) => ({ n: i + 1, name, need }));

// Three are open at a time. `stat` is a counter kept by the show; `all` adds up over many shows, otherwise it is one show.
export const ORDERS = [
  { id: 'a1', text: 'Launch 2 shells in one show', stat: 'launches', n: 2, pay: 1 },
  { id: 'a2', text: 'Pack 3 stars into one shell', stat: 'mostStars', n: 3, pay: 1 },
  { id: 'a3', text: 'Hit the bumpers 60 times', stat: 'bumpers', n: 60, all: true, pay: 1 },
  { id: 'a4', text: 'Send the ball up both ramps in one show', stat: 'bothRamps', n: 1, pay: 1 },
  { id: 'a5', text: 'Pack a full shell of 5 stars', stat: 'mostStars', n: 5, pay: 1 },
  { id: 'a6', text: 'Make the skill shot', stat: 'skill', n: 1, pay: 1 },
  { id: 'a7', text: 'Draw a ×3 crowd', stat: 'crowd', n: 3, pay: 1 },
  { id: 'a8', text: 'Start a barrage', stat: 'barrages', n: 1, pay: 2 },
  { id: 'a9', text: 'Knock down all three red targets', stat: 'banks', n: 1, pay: 1 },
  { id: 'b1', text: 'Score 500,000 in one show', stat: 'score', n: 5e5, pay: 2 },
  { id: 'b2', text: 'Spin the wheel 150 times', stat: 'spins', n: 150, all: true, pay: 1 },
  { id: 'b3', text: 'Launch a Peony', stat: 'type:peony', n: 1, pay: 1 },
  { id: 'b4', text: 'Launch a 6-inch shell', stat: 'cal', n: 6, pay: 2 },
  { id: 'b5', text: 'Launch 5 different fireworks in one show', stat: 'kinds', n: 5, pay: 2 },
  { id: 'b6', text: 'Both ramps in a row', stat: 'combos', n: 1, pay: 2 },
  { id: 'b7', text: 'Launch a Weeping shell', stat: 'fx:willow', n: 1, pay: 1 },
  { id: 'b8', text: 'Hit 5 salvos in barrages', stat: 'jackpots', n: 5, all: true, pay: 2 },
  { id: 'b9', text: 'Pack 40 blue stars', stat: 'star:blue', n: 40, all: true, pay: 2 },
  { id: 'c1', text: 'Launch a Chrysanthemum', stat: 'type:chrys', n: 1, pay: 2 },
  { id: 'c2', text: 'Draw a ×5 crowd', stat: 'crowd', n: 5, pay: 2 },
  { id: 'c3', text: 'Score 1,500,000 in one show', stat: 'score', n: 15e5, pay: 2 },
  { id: 'c4', text: 'Launch a Carnival', stat: 'type:carnival', n: 1, pay: 2 },
  { id: 'c5', text: 'Launch a Crackling shell', stat: 'fx:crackle', n: 1, pay: 1 },
  { id: 'c6', text: 'Hit the bumpers 60 times in one show', stat: 'bumpers', n: 60, pay: 2 },
  { id: 'c7', text: 'Launch 8 shells in one show', stat: 'launches', n: 8, pay: 2 },
  { id: 'c8', text: 'Launch one shell worth 250,000', stat: 'best', n: 25e4, pay: 2 },
  { id: 'c9', text: 'Launch a Harlequin', stat: 'type:harlequin', n: 1, pay: 3 },
  { id: 'd1', text: 'Start 2 barrages in one show', stat: 'barrages', n: 2, pay: 3 },
  { id: 'd2', text: 'Launch a 9-inch shell', stat: 'cal', n: 9, pay: 3 },
  { id: 'd3', text: 'Three ramps in a row', stat: 'comboBest', n: 3, pay: 3 },
  { id: 'd4', text: 'Earn an encore', stat: 'encores', n: 1, pay: 3 },
  { id: 'd5', text: 'Launch a Splitting shell', stat: 'fx:split', n: 1, pay: 2 },
  { id: 'd6', text: 'Launch a Sunflower', stat: 'type:sunflower', n: 1, pay: 3 },
  { id: 'd7', text: 'Score 5,000,000 in one show', stat: 'score', n: 5e6, pay: 3 },
  { id: 'd8', text: 'Pack 60 green stars', stat: 'star:green', n: 60, all: true, pay: 3 },
  { id: 'd9', text: 'Launch 8 different fireworks in one show', stat: 'kinds', n: 8, pay: 3 },
  { id: 'e1', text: 'Launch a Royal Peony', stat: 'type:royal', n: 1, pay: 3 },
  { id: 'e2', text: 'Hit 3 salvos in one show', stat: 'jackpots', n: 3, pay: 3 },
  { id: 'e3', text: 'Launch one shell worth 1,000,000', stat: 'best', n: 1e6, pay: 3 },
  { id: 'e4', text: 'Launch a Rainbow', stat: 'type:rainbow', n: 1, pay: 4 },
  { id: 'e5', text: 'Draw a ×8 crowd', stat: 'crowd', n: 8, pay: 4 },
  { id: 'e6', text: 'Launch a Tiger Eye', stat: 'type:tiger', n: 1, pay: 4 },
  { id: 'e7', text: 'Launch a 12-inch shell', stat: 'cal', n: 12, pay: 4 },
  { id: 'e8', text: 'Score 15,000,000 in one show', stat: 'score', n: 15e6, pay: 4 },
  { id: 'e9', text: 'Launch any five-of-a-color set piece', stat: 'setPieces', n: 1, pay: 5 },
  { id: 'f1', text: 'Launch 150 shells', stat: 'launches', n: 150, all: true, pay: 4 },
  { id: 'f2', text: 'Score 40,000,000 in one show', stat: 'score', n: 4e7, pay: 5 },
  { id: 'f3', text: 'Launch The Works', stat: 'type:works', n: 1, pay: 6 },
];

// The daily show: same venue, same offers and same request for everybody, once the date is known.
export const REQUESTS = [
  { text: 'A wedding on the quay. White stars pay more.', mods: { colour: 'white' } },
  { text: 'The mayor likes blue. Blue stars pay more.', mods: { colour: 'blue' } },
  { text: 'Harvest supper. Gold stars pay more.', mods: { colour: 'gold' } },
  { text: 'The fire brigade came. Red stars pay more.', mods: { colour: 'red' } },
  { text: 'The gardeners\' ball. Green stars pay more.', mods: { colour: 'green' } },
  { text: 'A critic is watching. Everything pays double, but repeats draw nobody.', mods: { pay: 2, snob: true } },
  { text: 'A delivery mix-up. Double powder all night.', mods: { powder: 1 } },
  { text: 'Two apprentices tonight. A second ball follows each one out.', mods: { two: true } },
];
