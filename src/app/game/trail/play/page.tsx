import PlayPage, { PlayTopBar } from "@/components/game/PlayPage";
import { playMetadata } from "@/components/game/metadata";
import { ACCENTS } from "@/components/game/accents";
import TrailApp from "@/games/trail/TrailApp";

export const metadata = playMetadata("trail");

export default function Page() {
  return (
    <PlayPage slug="trail">
      <div className="trail">
        <div className="gshell" style={ACCENTS.trail}>
          <PlayTopBar slug="trail" />
          <TrailApp />
        </div>
      </div>
    </PlayPage>
  );
}
