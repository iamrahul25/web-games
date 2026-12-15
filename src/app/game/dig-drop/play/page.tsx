import PlayPage from "@/components/game/PlayPage";
import { playMetadata } from "@/components/game/metadata";
import { DIG_DROP_ACCENT } from "@/games/dig-drop/theme";
import DigDropApp from "@/games/dig-drop/DigDropApp";

export const metadata = playMetadata("dig-drop");

export default function Page() {
  return (
    <PlayPage slug="dig-drop">
      <div className="gshell" style={DIG_DROP_ACCENT}>
        <DigDropApp />
      </div>
    </PlayPage>
  );
}
