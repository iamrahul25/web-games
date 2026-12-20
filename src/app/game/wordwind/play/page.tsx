import PlayPage from "@/components/game/PlayPage";
import { ResetOnLeave } from "@/components/game/leave";
import { playMetadata } from "@/components/game/metadata";
import { ACCENTS } from "@/components/game/accents";
import WordwindApp from "@/games/wordwind/WordwindApp";

export const metadata = playMetadata("wordwind");

export default function Page() {
  return (
    <PlayPage slug="wordwind">
      <div className="puzzle wordwind">
        <div className="gshell" style={ACCENTS.wordwind}>
          <ResetOnLeave>
            <WordwindApp />
          </ResetOnLeave>
        </div>
      </div>
    </PlayPage>
  );
}
