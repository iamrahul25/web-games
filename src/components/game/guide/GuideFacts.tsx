import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { RichGuide } from "@/games/rich-guides/types";
import GuideIcon from "./icons";

/** Tablets show three cells and two wider ones below; phones two by two, with the last one full width. In the banner (globals.css), WIDE cells take a whole line. */
const THIRD = "sm:col-span-2 lg:col-span-1";
const HALF = "sm:col-span-3 lg:col-span-1";
const WIDE = "is-wide";

function Fact({ label, color, icon, className, children }: { label: string; color: string; icon: string; className: string; children: ReactNode }) {
  return (
    <div className={`guide-fact flex min-w-0 flex-col justify-center px-4 py-3.5 ${className}`} style={{ "--tone": color } as CSSProperties}>
      <dt className="guide-title flex items-center gap-1.5 text-[13px] font-bold">
        <GuideIcon name={icon} size={16} />
        {label}
      </dt>
      <dd className="mt-1 text-[17px] leading-snug font-extrabold">{children}</dd>
    </div>
  );
}

/** The game's facts in one closed block: players, alone or together, devices and type. In wide windows it lies on the right end of the banner (its parent is as large as the banner), else it is a row below it. */
export default function GuideFacts({ rich }: { rich: RichGuide }) {
  const { players, art } = rich;
  return (
    <dl className="home-card guide-facts mt-4 grid grid-cols-2 overflow-hidden rounded-2xl border sm:grid-cols-6 lg:grid-cols-5">
      <Fact label="Players" icon="friends" color="#c2255c" className={`${THIRD} ${WIDE}`}>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {players.max === 1 ? "1 player" : `${players.min}–${players.max} players`}
          {players.faces && (
            <span className="flex -space-x-2" aria-hidden>
              {players.faces.map((f) => (
                <GuideIcon key={f} name={`art:${f}`} art={art} size={26} />
              ))}
            </span>
          )}
        </span>
      </Fact>
      <Fact label="Single player" icon="bot" color="#7c3aed" className={THIRD}>
        Yes
      </Fact>
      <Fact label="Multiplayer" icon="globe" color="#1072ed" className={THIRD}>
        {players.max > 1 ? "Yes" : "No"}
      </Fact>
      <Fact label="Plays on" icon="pc" color="#0f766e" className={`${HALF} ${WIDE}`}>
        <span className="flex gap-4 text-xs font-bold">
          {[
            ["phone", "Phone"],
            ["tablet", "Tablet"],
            ["pc", "PC"],
          ].map(([icon, name]) => (
            <span key={name} className="flex flex-col items-center gap-0.5">
              <GuideIcon name={icon} size={24} />
              {name}
            </span>
          ))}
        </span>
      </Fact>
      <Fact label="Type" icon="dice" color="#c2410c" className={`max-sm:col-span-2 ${HALF} ${WIDE}`}>
        <span className="flex flex-wrap gap-1.5">
          {rich.types.map((t) => (
            <Link key={t.name} href={t.href} className="guide-type inline-flex items-center gap-1 rounded-full py-1 pr-2 pl-3 text-sm">
              {t.name}
              <GuideIcon name="arrow" size={13} />
            </Link>
          ))}
        </span>
      </Fact>
    </dl>
  );
}
