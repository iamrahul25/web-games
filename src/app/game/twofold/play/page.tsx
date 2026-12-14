import PlayPage, { PlayTopBar } from "@/components/game/PlayPage";
import { playMetadata } from "@/components/game/metadata";
import { ACCENTS } from "@/components/game/accents";
import TwofoldApp from "@/games/twofold/TwofoldApp";

export const metadata = playMetadata("twofold");

export default function Page() {
  return (
    <PlayPage slug="twofold">
      <div className="puzzle twofold">
        <div className="gshell" style={ACCENTS.twofold}>
          <PlayTopBar slug="twofold" />
          <TwofoldApp />
        </div>
      </div>
    </PlayPage>
  );
}
