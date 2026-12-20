import PlayPage from "@/components/game/PlayPage";
import { ResetOnLeave } from "@/components/game/leave";
import { playMetadata } from "@/components/game/metadata";
import { ACCENTS } from "@/components/game/accents";
import TrailApp from "@/games/trail/TrailApp";

export const metadata = playMetadata("trail");

export default function Page() {
  return (
    <PlayPage slug="trail">
      <div className="trail">
        <div className="gshell" style={ACCENTS.trail}>
          <ResetOnLeave>
            <TrailApp />
          </ResetOnLeave>
        </div>
      </div>
    </PlayPage>
  );
}
