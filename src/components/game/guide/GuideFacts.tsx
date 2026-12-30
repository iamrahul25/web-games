import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { RichGuide } from "@/games/rich-guides/types";
import GuideIcon from "./icons";

function Fact({ label, color, icon, wide = false, children, note }: { label: string; color: string; icon: string; wide?: boolean; children: ReactNode; note?: string }) {
  return (
    <div className={`guide-fact flex min-w-0 flex-col justify-center px-4 py-3.5 ${wide ? "max-sm:col-span-2" : ""}`} style={{ "--tone": color } as CSSProperties}>
      <dt className="guide-title flex items-center gap-1.5 text-[13px] font-bold">
        <GuideIcon name={icon} size={16} />
        {label}
      </dt>
      <dd className="mt-1 text-[17px] leading-snug font-extrabold">{children}</dd>
      {note && <dd className="home-sub text-[13px] leading-snug">{note}</dd>}
    </div>
  );
}

/** The game's facts in one closed row over the full width: players, alone or together, levels, devices and type. */
export default function GuideFacts({ rich }: { rich: RichGuide }) {
  const { players, art, levels } = rich;
  return (
    <dl className="home-card guide-facts mt-4 grid grid-cols-2 overflow-hidden rounded-2xl border sm:grid-cols-3 xl:grid-cols-6">
      <Fact label="Players" icon="friends" color="#c2255c" note={players.note}>
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {players.min}–{players.max} players
          {players.faces && (
            <span className="flex -space-x-2" aria-hidden>
              {players.faces.map((f) => (
                <GuideIcon key={f} name={`art:${f}`} art={art} size={26} />
              ))}
            </span>
          )}
        </span>
      </Fact>
      <Fact label="Single player" icon="bot" color="#7c3aed" note={rich.single}>
        Yes
      </Fact>
      <Fact label="Multiplayer" icon="globe" color="#1072ed" note={rich.multi}>
        Yes
      </Fact>
      {levels && (
        <Fact label={levels.label} icon="star" color="#b7791f" note={levels.note}>
          {levels.value}
        </Fact>
      )}
      <Fact label="Plays on" icon="pc" color="#0f766e">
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
      <Fact label="Type" icon="dice" color="#c2410c">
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
