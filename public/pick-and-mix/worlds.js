// Ten worlds of 100 levels, five stops each. Colors drive the board and the map.
export const WORLDS = [
  { id: 'sherbet', name: 'Sherbet Shore', tray: '#1d5a7a', rim: '#ffd98a', jam: '#f0386b', map: ['#ffe08a', '#ffd062', '#fff1c2'], road: '#fff8e6', edge: '#ff5d86', props: ['lolli1', 'drop1', 'cone', 'drop2'], stops: ['Fizz Pier', 'Dib Dab Dunes', 'Lemon Cove', 'Paper Boat Bay', 'Lighthouse Rock'], root: 60, bpm: 84 },
  { id: 'toffee', name: 'Toffee Hills', tray: '#6b3216', rim: '#ffe0a3', jam: '#e8304f', map: ['#eea24e', '#e08d36', '#ffc679'], road: '#fff0d2', edge: '#8f4513', props: ['cookie', 'drop2', 'choco', 'lolli2'], stops: ['Butterscotch Lane', 'Fudge Farm', 'Brittle Bridge', 'Honeycomb Hollow', 'Caramel Quarry'], root: 57, bpm: 80 },
  { id: 'mint', name: 'Mint Meadow', tray: '#0b4650', rim: '#d6ffe9', jam: '#e33a74', map: ['#6fdcab', '#57cd99', '#a4f0cb'], road: '#fbfff6', edge: '#17a673', props: ['cane2', 'drop3', 'macaron', 'mallow'], stops: ['Humbug House', 'Spearmint Spinney', 'Cool Stream', 'Imperial Gate', 'Peppermint Green'], root: 62, bpm: 82 },
  { id: 'raspberry', name: 'Raspberry Ripple', tray: '#561440', rim: '#ffe3ea', jam: '#9450f5', map: ['#ff9dbb', '#ff86ab', '#ffc9d8'], road: '#fff6f4', edge: '#d81e55', props: ['jelly', 'cone', 'drop1', 'cupcake'], stops: ['Jelly Junction', 'Trifle Terrace', 'Bramble Bend', 'Coulis Falls', 'Pavlova Point'], root: 58, bpm: 86 },
  { id: 'liquorice', name: 'Licorice Lane', tray: '#2b1a40', rim: '#ff9fc6', jam: '#ff3f7c', map: ['#6d4a8e', '#5e3d7d', '#8a63ab'], road: '#ffe9f3', edge: '#ff65a8', props: ['allsort', 'lolli3', 'cane', 'drop4'], stops: ['Allsort Alley', 'Bootlace Bridge', 'Catherine Wheel', 'Pontefract Yard', 'Midnight Market'], root: 55, bpm: 78 },
  { id: 'mallow', name: 'Marshmallow Peaks', tray: '#4a5aa0', rim: '#ffffff', jam: '#f2457e', map: ['#fbdceb', '#f5cde2', '#ffffff'], road: '#ffffff', edge: '#8fb7ff', props: ['mallow', 'macaron', 'drop1', 'lolli3'], stops: ['Pillow Pass', 'Snowball Slope', 'Teacake Tarn', 'Fluff Summit', 'Cloudberry Camp'], root: 65, bpm: 76 },
  { id: 'cocoa', name: 'Cocoa Canyon', tray: '#401d10', rim: '#ffcf9a', jam: '#f23a55', map: ['#a65f34', '#955128', '#c67f4e'], road: '#ffe9cd', edge: '#5d2811', props: ['choco', 'cookie', 'cane', 'donut'], stops: ['Truffle Trail', 'Praline Pass', 'Bean Mill', 'Ganache Gorge', 'Brownie Butte'], root: 57, bpm: 82 },
  { id: 'bubblegum', name: 'Bubblegum Bay', tray: '#1c4f9a', rim: '#ffd1ea', jam: '#ff4a92', map: ['#ff9fce', '#ff8cc3', '#ffc4e1'], road: '#f2fbff', edge: '#35b7e8', props: ['donut', 'lolli2', 'cupcake', 'drop4'], stops: ['Pop Parade', 'Gumball Garden', 'Stretch Street', 'Bubble Baths', 'Sticky Wharf'], root: 60, bpm: 90 },
  { id: 'frosted', name: 'Frosted Fjord', tray: '#174a80', rim: '#e3f7ff', jam: '#ee3f7a', map: ['#c5ebfa', '#aee0f5', '#eafaff'], road: '#ffffff', edge: '#4aa8e6', props: ['cane2', 'mallow', 'jelly', 'cone'], stops: ['Icing Inlet', 'Sorbet Shelf', 'Glacier Mint', 'Snowcone Sound', 'Aurora Dome'], root: 62, bpm: 74 },
  { id: 'galaxy', name: 'Gobstopper Galaxy', tray: '#1d1150', rim: '#ffc95c', jam: '#ff4fa0', map: ['#4b2f9c', '#3f2589', '#6a4cc0'], road: '#ffe9b8', edge: '#38d6e8', props: ['lolli3', 'donut', 'drop4', 'allsort'], stops: ['Sprinkle Belt', 'Comet Cone', 'Milky Nougat', 'Jawbreaker Moon', 'The Last Jar'], root: 56, bpm: 80 },
];
export const worldOf = n => WORLDS[Math.min(9, ((n - 1) / 100) | 0)];
export const stopOf = n => { const i = ((n - 1) / 20) | 0; return WORLDS[(i / 5) | 0].stops[i % 5]; };
export const TIERS = ['Easy', 'Normal', 'Hard', 'Jawbreaker'];
// What each new idea is called and how it works, shown the first time it turns up.
export const NEWS = {
  jam: ['Jam', 'Match sweets on top of the jam to scoop it up.', 'jam'],
  frost: ['Icing', 'Match next to icing to crack it. Swirls take more hits.', 'frost2'],
  apple: ['Toffee apple', 'Clear a way down. It leaves when it reaches the bottom of the board.', 'apple'],
  saucer: ['Flying saucer', 'Match four in a square to make one. It flies off to hit what you need most.', 'hearts'],
  lock: ['Bootlaces', 'A tied sweet cannot move. Match it where it sits to snap the laces.', 'lock'],
  thick: ['Thick icing', 'Each swirl is another layer. A cherry on top means four hits.', 'frost4'],
  jam2: ['Double jam', 'The dark jam is two layers deep. Clear it twice.', 'jam'],
  choc: ['Chocolate', 'It creeps over one more sweet every turn you leave it alone.', 'choc'],
  ginger: ['Gingerbread', 'Gingerbread folk are hiding under the icing sugar. Clear it to find them.', 'ginger'],
  wheel: ['Licorice wheel', 'It falls like a sweet but never matches, and it stops striped blasts.', 'wheel'],
  portal: ['Swirl gates', 'Sweets drop into one gate and come out of its twin.', 'portal'],
  honey: ['Honey', 'Match with a sweet on honey and it spreads. Cover the whole board.', 'honey'],
  bag: ['Paper bag', 'Match beside it three times. It bursts and throws out special sweets.', 'bag2'],
  fizz: ['Fizzer', 'Clear it before its number runs out, or it all goes pop.', 'cap'],
  belt: ['Conveyor', 'Everything on the belt moves one step after each turn.', 'belt'],
  pot: ['Cocoa pot', 'It keeps making chocolate. Match beside it to hold it back for a turn.', 'pot'],
};
