import { IconTile } from "./icons";

const TONES = ["#1072ed", "#c2255c", "#0f766e", "#c2410c", "#7c3aed", "#b7791f"];

/** Texts as cards, each with an icon. The cards of a last row that is not full share its width. `numbered`: the steps of an ordered list, with their number. */
export default function GuideCards({ texts, icons, art, numbered = false, columns = 3 }: { texts: string[]; icons: string[]; art?: string; numbered?: boolean; columns?: 2 | 3 }) {
  const List = numbered ? "ol" : "ul";
  return (
    <List className={"flex flex-wrap gap-3"}>
      {texts.map((text, i) => (
        <li key={text} className={`home-card flex grow basis-full items-start gap-3.5 rounded-2xl border p-4 sm:basis-[calc(50%-12px)] ${columns === 3 ? "xl:basis-[calc(33.333%-12px)]" : ""}`}>
          <span className="relative flex-none">
            <IconTile name={icons[i] ?? "star"} color={TONES[i % TONES.length]} art={art} size={48} />
            {numbered && <span className="absolute -top-2 -left-2 grid h-6 w-6 place-items-center rounded-full bg-(--h-text) text-xs font-extrabold text-(--h-bg)">{i + 1}</span>}
          </span>
          <span className="home-sub min-w-0 self-center text-[15px] leading-snug sm:text-base sm:leading-snug">{text}</span>
        </li>
      ))}
    </List>
  );
}
