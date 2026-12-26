// Every name and number that shapes the game.

// loose: share of hands they like to play. aggr: bets and raises rather than calls. bluff: how often they lie.
// sticky: how badly they hate folding. tell: what they do when they are bluffing (see TELLS).
export const RIVALS = {
  otter: { name: 'Marlow', what: 'Otter', loose: 0.5, aggr: 0.35, bluff: 0.1, sticky: 0.75, tell: 'hat', style: 'Plays nearly everything and hates to fold.' },
  frog: { name: 'Dilys', what: 'Frog', loose: 0.24, aggr: 0.3, bluff: 0.06, sticky: 0.35, tell: 'blink', style: 'Waits for good cards. Believe her raises.' },
  duck: { name: 'Mr Crumb', what: 'Duck', loose: 0.44, aggr: 0.7, bluff: 0.3, sticky: 0.4, tell: 'bob', style: 'Bets first and thinks later.' },
  turtle: { name: 'Fenn', what: 'Turtle', loose: 0.17, aggr: 0.45, bluff: 0.05, sticky: 0.3, tell: 'hide', style: 'Folds for an hour, then takes your stack.' },
  rat: { name: 'Nan', what: 'Rat', loose: 0.33, aggr: 0.65, bluff: 0.24, sticky: 0.35, tell: 'ears', style: 'Raises in position and steals the blinds.' },
  beaver: { name: 'Tuck', what: 'Beaver', loose: 0.4, aggr: 0.45, bluff: 0.12, sticky: 0.7, tell: 'grin', style: 'Will call you down to see it.' },
  heron: { name: 'Lady Ash', what: 'Heron', loose: 0.24, aggr: 0.75, bluff: 0.2, sticky: 0.3, tell: 'tilt', style: 'Few hands, played hard.' },
  hedgehog: { name: 'Quill', what: 'Hedgehog', loose: 0.28, aggr: 0.55, bluff: 0.16, sticky: 0.4, tell: 'puff', style: 'Balanced and patient. Hard to read.' },
  badger: { name: 'Warden', what: 'Badger', loose: 0.26, aggr: 0.7, bluff: 0.18, sticky: 0.4, tell: 'look', style: 'Bets for value, every street.' },
  pike: { name: 'Slim', what: 'Pike', loose: 0.38, aggr: 0.9, bluff: 0.36, sticky: 0.35, tell: 'still', style: 'Relentless. Somebody has to call him.' },
};

export const TELLS = {
  hat: 'tugs his hat down',
  blink: 'blinks twice, quickly',
  bob: 'bobs his head',
  hide: 'sinks into his shell',
  ears: 'twitches her ears',
  grin: 'cannot hide a grin',
  tilt: 'tilts her head',
  puff: 'puffs himself up',
  look: 'glances at the pot',
  still: 'leans in close',
};

export const VENUES = [
  { id: 'bait', name: 'The Bait Shop', blurb: 'Loose players and small stakes. A good place to learn.', buyin: 500, cash: 1000, sb: 5, bb: 10, skill: 0.25, cast: ['otter', 'frog', 'duck', 'turtle', 'beaver'] },
  { id: 'boat', name: 'The Houseboat', blurb: 'They have started paying attention to position.', buyin: 2500, cash: 5000, sb: 25, bb: 50, skill: 0.5, cast: ['rat', 'beaver', 'duck', 'turtle', 'hedgehog'] },
  { id: 'steamer', name: 'The Paddle Steamer', blurb: 'Sharper bets, better bluffs and a dress code.', buyin: 10000, cash: 20000, sb: 100, bb: 200, skill: 0.75, cast: ['heron', 'rat', 'hedgehog', 'otter', 'badger'] },
  { id: 'light', name: 'The Lighthouse', blurb: 'The best on the river. They play until morning.', buyin: 50000, cash: 100000, sb: 500, bb: 1000, skill: 1, cast: ['pike', 'badger', 'heron', 'rat', 'hedgehog'] },
];

export const LEVELS = { easy: ['Easy', -0.25], normal: ['Normal', 0], hard: ['Hard', 0.3] };

export const START_BANK = 2000;
export const TOP_UP = 1000;

// Tournaments: everyone starts with the same stack and the blinds climb every few hands.
export const TOURNEY = {
  stack: 1500,
  handsPerLevel: 6,
  blinds: [[10, 20], [15, 30], [25, 50], [40, 80], [60, 120], [100, 200], [150, 300], [250, 500], [400, 800], [600, 1200], [1000, 2000], [2000, 4000]],
  share: [0.5, 0.3, 0.2],
};
export const prize = (venue, place) => Math.round(venue.buyin * 6 * (TOURNEY.share[place - 1] || 0));
