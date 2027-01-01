import { game2048 } from "./2048";
import { beastsVsAliens } from "./beasts-vs-aliens";
import { blindSalvo } from "./blind-salvo";
import { brickBreach } from "./brick-breach";
import { broadside } from "./broadside";
import { bumperCup } from "./bumper-cup";
import { businessTycoon } from "./business-tycoon";
import { buzzOff } from "./buzz-off";
import { carrom } from "./carrom";
import { chess } from "./chess";
import { clackdown } from "./clackdown";
import { coilClash } from "./coil-clash";
import { connectTheDots } from "./connect-the-dots";
import { cornerPocket } from "./corner-pocket";
import { craterDuel } from "./crater-duel";
import { critterCrate } from "./critter-crate";
import { crowdSurge } from "./crowd-surge";
import { deadOnDelivery } from "./dead-on-delivery";
import { deedhaven } from "./deedhaven";
import { digDrop } from "./dig-drop";
import { dockfall } from "./dockfall";
import { dotsAndBoxes } from "./dots-and-boxes";
import { doubleTake } from "./double-take";
import { dunefall } from "./dunefall";
import { fairSlice } from "./fair-slice";
import { farwheel } from "./farwheel";
import { fickleFloor } from "./fickle-floor";
import { fullSendRacing } from "./full-send-racing";
import { fuseline } from "./fuseline";
import { glaze } from "./glaze";
import { guesswork } from "./guesswork";
import { gulpington } from "./gulpington";
import { handset } from "./handset";
import { hangman } from "./hangman";
import { hedgerowRun } from "./hedgerow-run";
import { helixDrop } from "./helix-drop";
import { hillHopper } from "./hill-hopper";
import { hopAndCrown } from "./hop-and-crown";
import { jellyStack } from "./jelly-stack";
import { jigsaw } from "./jigsaw";
import { kettleCorps } from "./kettle-corps";
import { knifeToss } from "./knife-toss";
import { knockOn } from "./knock-on";
import { knuckleRiot } from "./knuckle-riot";
import { lastBite } from "./last-bite";
import { lastCard } from "./last-card";
import { lastPiece } from "./last-piece";
import { loopLine } from "./loop-line";
import { loopjaw } from "./loopjaw";
import { lootLasso } from "./loot-lasso";
import { lowFuel } from "./low-fuel";
import { ludo } from "./ludo";
import { lumenBoard } from "./lumen-board";
import { lumoLeap } from "./lumo-leap";
import { marbleMosaic } from "./marble-mosaic";
import { mindMeter } from "./mind-meter";
import { moonMarket } from "./moon-market";
import { mowbot } from "./mowbot";
import { neonLink } from "./neon-link";
import { ninefold } from "./ninefold";
import { oakAndIvory } from "./oak-and-ivory";
import { orbitalPinball } from "./orbital-pinball";
import { parcel } from "./parcel";
import { patchlands } from "./patchlands";
import { penFight } from "./pen-fight";
import { pickAndMix } from "./pick-and-mix";
import { pictoSums } from "./picto-sums";
import { pipeBloom } from "./pipe-bloom";
import { potshot } from "./potshot";
import { rinkRush } from "./rink-rush";
import { riverRats } from "./river-rats";
import { rollsplash } from "./rollsplash";
import { roninRush } from "./ronin-rush";
import { sizzleSort } from "./sizzle-sort";
import { skyfin } from "./skyfin";
import { slackwater } from "./slackwater";
import { snakeFill } from "./snake-fill";
import { snakesAndLadders } from "./snakes-and-ladders";
import { snapfit } from "./snapfit";
import { solitaire } from "./solitaire";
import { sproutSplash } from "./sprout-splash";
import { stackTower } from "./stack-tower";
import { standWellBack } from "./stand-well-back";
import { stardrop } from "./stardrop";
import { stickerSlide } from "./sticker-slide";
import { stillBug } from "./still-bug";
import { stirred } from "./stirred";
import { sunpane } from "./sunpane";
import { tileTales } from "./tile-tales";
import { tiltwood } from "./tiltwood";
import { trail } from "./trail";
import { trickle } from "./trickle";
import { tumbleBrick } from "./tumble-brick";
import { twofold } from "./twofold";
import { waterSort } from "./water-sort";
import { wordgrove } from "./wordgrove";
import { wordwind } from "./wordwind";
import type { RichGuide } from "./types";

/** The games that have the visual guide page; npm run check:guides checks each of them. */
export const RICH_GUIDES: Record<string, RichGuide> = {
  "2048": game2048,
  "beasts-vs-aliens": beastsVsAliens,
  "blind-salvo": blindSalvo,
  "brick-breach": brickBreach,
  broadside,
  "bumper-cup": bumperCup,
  "business-tycoon": businessTycoon,
  "buzz-off": buzzOff,
  carrom,
  chess,
  clackdown,
  "coil-clash": coilClash,
  "connect-the-dots": connectTheDots,
  "corner-pocket": cornerPocket,
  "crater-duel": craterDuel,
  "critter-crate": critterCrate,
  "crowd-surge": crowdSurge,
  "dead-on-delivery": deadOnDelivery,
  deedhaven,
  "dig-drop": digDrop,
  dockfall,
  "dots-and-boxes": dotsAndBoxes,
  "double-take": doubleTake,
  dunefall,
  "fair-slice": fairSlice,
  farwheel,
  "fickle-floor": fickleFloor,
  "full-send-racing": fullSendRacing,
  fuseline,
  glaze,
  guesswork,
  gulpington,
  handset,
  hangman,
  "hedgerow-run": hedgerowRun,
  "helix-drop": helixDrop,
  "hill-hopper": hillHopper,
  "hop-and-crown": hopAndCrown,
  "jelly-stack": jellyStack,
  jigsaw,
  "kettle-corps": kettleCorps,
  "knife-toss": knifeToss,
  "knock-on": knockOn,
  "knuckle-riot": knuckleRiot,
  "last-bite": lastBite,
  "last-card": lastCard,
  "last-piece": lastPiece,
  "loop-line": loopLine,
  loopjaw,
  "loot-lasso": lootLasso,
  "low-fuel": lowFuel,
  ludo,
  "lumen-board": lumenBoard,
  "lumo-leap": lumoLeap,
  "marble-mosaic": marbleMosaic,
  "mind-meter": mindMeter,
  "moon-market": moonMarket,
  mowbot,
  "neon-link": neonLink,
  ninefold,
  "oak-and-ivory": oakAndIvory,
  "orbital-pinball": orbitalPinball,
  parcel,
  patchlands,
  "pen-fight": penFight,
  "pick-and-mix": pickAndMix,
  "picto-sums": pictoSums,
  "pipe-bloom": pipeBloom,
  potshot,
  "rink-rush": rinkRush,
  "river-rats": riverRats,
  rollsplash,
  "ronin-rush": roninRush,
  "sizzle-sort": sizzleSort,
  skyfin,
  slackwater,
  "snake-fill": snakeFill,
  "snakes-and-ladders": snakesAndLadders,
  snapfit,
  solitaire,
  "sprout-splash": sproutSplash,
  "stack-tower": stackTower,
  "stand-well-back": standWellBack,
  stardrop,
  "sticker-slide": stickerSlide,
  "still-bug": stillBug,
  stirred,
  sunpane,
  "tile-tales": tileTales,
  tiltwood,
  trail,
  trickle,
  "tumble-brick": tumbleBrick,
  twofold,
  "water-sort": waterSort,
  wordgrove,
  wordwind,
};
