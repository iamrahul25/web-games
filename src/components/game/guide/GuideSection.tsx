import type { CSSProperties, ReactNode } from "react";
import GuideIcon from "./icons";

/** A section of the guide page: its title in a colour of its own, with an icon, over the page's full width. */
export default function GuideSection({ id, icon, color, title, text, children }: { id: string; icon: string; color: string; title: string; text?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-9 sm:mt-11" style={{ "--tone": color } as CSSProperties}>
      <h2 id={id} className="guide-title flex scroll-mt-28 items-center gap-2.5 text-[22px] leading-tight font-extrabold tracking-tight sm:text-[26px] xl:scroll-mt-20">
        <span className="guide-tile is-solid h-9 w-9">
          <GuideIcon name={icon} size={20} />
        </span>
        {title}
      </h2>
      {text && <p className="home-sub mt-2">{text}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
