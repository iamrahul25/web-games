import Link from "next/link";
import { CATEGORY_PAGES, categoryPath } from "@/games/category-pages";

/** Links to the category pages, for the footers. */
export default function CategoryLinks() {
  return (
    <nav aria-label="Game categories" className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 px-4">
      {CATEGORY_PAGES.map((page) => (
        <Link key={page.slug} href={categoryPath(page.slug)} className="hover:underline">
          {page.name}
        </Link>
      ))}
    </nav>
  );
}
