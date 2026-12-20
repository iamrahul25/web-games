import PlayPage from "@/components/game/PlayPage";
import { ResetOnLeave } from "@/components/game/leave";
import { playMetadata } from "@/components/game/metadata";
import { ACCENTS } from "@/components/game/accents";
import StardropApp from "@/games/stardrop/StardropApp";

export const metadata = playMetadata("stardrop");

export default function Page() {
  return (
    <PlayPage slug="stardrop">
      <div className="puzzle stardrop">
        <div className="gshell" style={ACCENTS.stardrop}>
          <ResetOnLeave>
            <StardropApp />
          </ResetOnLeave>
        </div>
      </div>
    </PlayPage>
  );
}
