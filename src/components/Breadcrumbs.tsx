import Link from "next/link";
import { isValidElement, type ReactNode } from "react";
import GuideIcon from "@/components/game/guide/icons";
import { SITE } from "@/lib/site";

export interface Crumb {
  name: string;
  /** Site path, e.g. "/games". */
  href: string;
}

/** The trail at the top of a page. The last crumb is the page itself. `icons`: one for each crumb, by name or drawn. */
export default function Breadcrumbs({ items, icons }: { items: Crumb[]; icons?: ReactNode[] }) {
  return (
    <nav aria-label="Breadcrumb" className="home-sub text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          const given = icons?.[i];
          const icon = typeof given === "string" ? <GuideIcon name={given} size={16} /> : isValidElement(given) ? given : null;
          return (
            <li key={c.href} className="flex min-w-0 items-center gap-2">
              {last ? (
                <span aria-current="page" className="flex items-center gap-1.5 font-semibold text-(--h-text)">
                  {icon}
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.href} className="flex items-center gap-1.5 py-1 hover:underline">
                    {icon}
                    {c.name}
                  </Link>
                  <span aria-hidden className="opacity-50">
                    ›
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** The same trail as schema.org data, for the page's JSON-LD graph. */
export function breadcrumbLd(id: string, items: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    "@id": id,
    itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.href === "/" ? SITE.url : `${SITE.url}${c.href}` })),
  };
}
