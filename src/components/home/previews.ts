/** The animated card art of every game, by slug. */
import DigDropPreview from "@/components/DigDropPreview";
import TrailPreview from "@/components/TrailPreview";
import ParcelPreview from "@/components/ParcelPreview";
import StardropPreview from "@/components/StardropPreview";
import TwofoldPreview from "@/components/TwofoldPreview";
import WordwindPreview from "@/components/WordwindPreview";
import LumenBoardPreview from "@/components/LumenBoardPreview";
import TumbleBrickPreview from "@/components/TumbleBrickPreview";
import GlazePreview from "@/components/GlazePreview";
import SproutSplashPreview from "@/components/SproutSplashPreview";
import NeonLinkPreview from "@/components/NeonLinkPreview";
import LoopLinePreview from "@/components/LoopLinePreview";
import StillBugPreview from "@/components/StillBugPreview";
import FairSlicePreview from "@/components/FairSlicePreview";
import CritterCratePreview from "@/components/CritterCratePreview";
import PictoSumsPreview from "@/components/PictoSumsPreview";
import BrickBreachPreview from "@/components/BrickBreachPreview";
import DoubleTakePreview from "@/components/DoubleTakePreview";
import SizzleSortPreview from "@/components/SizzleSortPreview";
import BuzzOffPreview from "@/components/BuzzOffPreview";
import WaterSortPreview from "@/components/WaterSortPreview";
import TileTalesPreview from "@/components/TileTalesPreview";
import MowbotPreview from "@/components/MowbotPreview";
import LootLassoPreview from "@/components/LootLassoPreview";
import PipeBloomPreview from "@/components/PipeBloomPreview";
import SnapfitPreview from "@/components/SnapfitPreview";
import TiltwoodPreview from "@/components/TiltwoodPreview";
import StickerSlidePreview from "@/components/StickerSlidePreview";
import RinkRushPreview from "@/components/RinkRushPreview";
import CrowdSurgePreview from "@/components/CrowdSurgePreview";
import FickleFloorPreview from "@/components/FickleFloorPreview";
import HelixDropPreview from "@/components/HelixDropPreview";
import StackTowerPreview from "@/components/StackTowerPreview";
import KnifeTossPreview from "@/components/KnifeTossPreview";
import SnakeFillPreview from "@/components/SnakeFillPreview";
import Game2048Preview from "@/components/Game2048Preview";
import CoilClashPreview from "@/components/CoilClashPreview";
import MindMeterPreview from "@/components/MindMeterPreview";
import BroadsidePreview from "@/components/BroadsidePreview";
import SunpanePreview from "@/components/SunpanePreview";
import JigsawPreview from "@/components/JigsawPreview";
import ChessPreview from "@/components/ChessPreview";
import LastCardPreview from "@/components/LastCardPreview";
import CarromPreview from "@/components/CarromPreview";
import BusinessTycoonPreview from "@/components/BusinessTycoonPreview";
import DeedhavenPreview from "@/components/DeedhavenPreview";
import MoonMarketPreview from "@/components/MoonMarketPreview";
import LudoPreview from "@/components/LudoPreview";
import CraterDuelPreview from "@/components/CraterDuelPreview";
import KettleCorpsPreview from "@/components/KettleCorpsPreview";
import HillHopperPreview from "@/components/HillHopperPreview";
import HopAndCrownPreview from "@/components/HopAndCrownPreview";
import OakAndIvoryPreview from "@/components/OakAndIvoryPreview";
import DotsAndBoxesPreview from "@/components/DotsAndBoxesPreview";
import NinefoldPreview from "@/components/NinefoldPreview";
import WordgrovePreview from "@/components/WordgrovePreview";
import HangmanPreview from "@/components/HangmanPreview";
import MarbleMosaicPreview from "@/components/MarbleMosaicPreview";
import SkyfinPreview from "@/components/SkyfinPreview";
import CornerPocketPreview from "@/components/CornerPocketPreview";

export const PREVIEWS: Record<string, React.ComponentType> = {
  "dig-drop": DigDropPreview,
  trail: TrailPreview,
  twofold: TwofoldPreview,
  wordwind: WordwindPreview,
  parcel: ParcelPreview,
  stardrop: StardropPreview,
  "lumen-board": LumenBoardPreview,
  "tumble-brick": TumbleBrickPreview,
  glaze: GlazePreview,
  "sprout-splash": SproutSplashPreview,
  "neon-link": NeonLinkPreview,
  "loop-line": LoopLinePreview,
  "still-bug": StillBugPreview,
  "fair-slice": FairSlicePreview,
  "critter-crate": CritterCratePreview,
  "picto-sums": PictoSumsPreview,
  "brick-breach": BrickBreachPreview,
  "double-take": DoubleTakePreview,
  "sizzle-sort": SizzleSortPreview,
  "buzz-off": BuzzOffPreview,
  "water-sort": WaterSortPreview,
  "tile-tales": TileTalesPreview,
  mowbot: MowbotPreview,
  "loot-lasso": LootLassoPreview,
  "pipe-bloom": PipeBloomPreview,
  snapfit: SnapfitPreview,
  tiltwood: TiltwoodPreview,
  "sticker-slide": StickerSlidePreview,
  "rink-rush": RinkRushPreview,
  "crowd-surge": CrowdSurgePreview,
  "fickle-floor": FickleFloorPreview,
  "helix-drop": HelixDropPreview,
  "stack-tower": StackTowerPreview,
  "knife-toss": KnifeTossPreview,
  "snake-fill": SnakeFillPreview,
  "coil-clash": CoilClashPreview,
  "mind-meter": MindMeterPreview,
  broadside: BroadsidePreview,
  "2048": Game2048Preview,
  sunpane: SunpanePreview,
  jigsaw: JigsawPreview,
  chess: ChessPreview,
  "last-card": LastCardPreview,
  carrom: CarromPreview,
  "business-tycoon": BusinessTycoonPreview,
  deedhaven: DeedhavenPreview,
  "moon-market": MoonMarketPreview,
  ludo: LudoPreview,
  "crater-duel": CraterDuelPreview,
  "kettle-corps": KettleCorpsPreview,
  "hill-hopper": HillHopperPreview,
  "hop-and-crown": HopAndCrownPreview,
  "oak-and-ivory": OakAndIvoryPreview,
  "dots-and-boxes": DotsAndBoxesPreview,
  ninefold: NinefoldPreview,
  wordgrove: WordgrovePreview,
  hangman: HangmanPreview,
  "marble-mosaic": MarbleMosaicPreview,
  skyfin: SkyfinPreview,
  "corner-pocket": CornerPocketPreview,
};
