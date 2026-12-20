import PlayPage from "@/components/game/PlayPage";
import { ResetOnLeave } from "@/components/game/leave";
import { playMetadata } from "@/components/game/metadata";
import { ACCENTS } from "@/components/game/accents";
import TwofoldApp from "@/games/twofold/TwofoldApp";

export const metadata = playMetadata("twofold");

export default function Page() {
  return (
    <PlayPage slug="twofold">
      <div className="puzzle twofold">
        <div className="gshell" style={ACCENTS.twofold}>
          <ResetOnLeave>
            <TwofoldApp />
          </ResetOnLeave>
        </div>
      </div>
    </PlayPage>
  );
}
