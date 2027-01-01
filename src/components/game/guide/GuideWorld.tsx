import type { CSSProperties } from "react";
import type { RichGuide } from "@/games/rich-guides/types";
import GuideIcon from "./icons";
import { cardWidth } from "./widths";

/** What is in the game, in pictures: for Business Tycoon every city, by region. Groups of a last row that is not full share its width. */
export default function GuideWorld({ groups, art }: { groups: NonNullable<RichGuide["world"]>["groups"]; art?: string }) {
  const width = cardWidth(groups.length, Math.max(...groups.map((g) => g.items.length)));
  return (
    <ul className="flex flex-wrap gap-3">
      {groups.map((g) => (
        <li key={g.name} className={`home-card grow basis-full overflow-hidden rounded-2xl border ${width}`} style={{ "--tone": g.color } as CSSProperties}>
          <h3 className="guide-band px-4 py-1.5 text-sm font-extrabold">{g.name}</h3>
          <ul className="flex flex-wrap justify-around gap-x-1 gap-y-3 px-2 py-3">
            {g.items.map((it) => (
              <li key={it.name} className="flex min-w-min flex-1 flex-col items-center text-center">
                <span className="guide-tile is-art h-14 w-14">
                  <GuideIcon name={`art:${it.art}`} art={art} size={44} />
                </span>
                <span className="mt-1.5 text-[13px] leading-tight font-bold">{it.name}</span>
                {it.note && <span className="home-sub text-xs">{it.note}</span>}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
