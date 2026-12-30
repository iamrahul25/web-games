import type { CSSProperties } from "react";
import type { RichGuide } from "@/games/rich-guides/types";
import GuideIcon from "./icons";

/** What is in the game, in pictures: for Business Tycoon every city, by region. */
export default function GuideWorld({ groups, art }: { groups: NonNullable<RichGuide["world"]>["groups"]; art?: string }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {groups.map((g) => (
        <li key={g.name} className="home-card overflow-hidden rounded-2xl border" style={{ "--tone": g.color } as CSSProperties}>
          <h3 className="guide-band px-4 py-1.5 text-sm font-extrabold">{g.name}</h3>
          <ul className="flex justify-around gap-1 px-2 py-3">
            {g.items.map((it) => (
              <li key={it.name} className="flex min-w-0 flex-col items-center text-center">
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
