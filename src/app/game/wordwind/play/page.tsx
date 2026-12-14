import PlayPage, { PlayTopBar } from "@/components/game/PlayPage";
import { playMetadata } from "@/components/game/metadata";
import { ACCENTS } from "@/components/game/accents";
import WordwindApp from "@/games/wordwind/WordwindApp";

export const metadata = playMetadata("wordwind");

export default function Page() {
  return (
    <PlayPage slug="wordwind">
      <div className="puzzle wordwind">
        <div className="gshell" style={ACCENTS.wordwind}>
          <PlayTopBar slug="wordwind" />
          <WordwindApp />
        </div>
      </div>
    </PlayPage>
  );
}
