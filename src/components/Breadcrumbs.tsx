import Link from "next/link";
import { SITE } from "@/lib/site";

export interface Crumb {
  name: string;
  /** Site path, e.g. "/games". */
  href: string;
}

/** The trail at the top of a page. The last crumb is the page itself. */
export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="home-sub text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={c.href} className="flex min-w-0 items-center gap-2">
              {last ? (
                <span aria-current="page" className="font-semibold text-(--h-text)">
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.href} className="py-1 hover:underline">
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
