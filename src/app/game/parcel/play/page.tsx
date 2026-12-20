import PlayPage from "@/components/game/PlayPage";
import { ResetOnLeave } from "@/components/game/leave";
import { playMetadata } from "@/components/game/metadata";
import { ACCENTS } from "@/components/game/accents";
import ParcelApp from "@/games/parcel/ParcelApp";

export const metadata = playMetadata("parcel");

export default function Page() {
  return (
    <PlayPage slug="parcel">
      <div className="puzzle parcel">
        <div className="gshell" style={ACCENTS.parcel}>
          <ResetOnLeave>
            <ParcelApp />
          </ResetOnLeave>
        </div>
      </div>
    </PlayPage>
  );
}
