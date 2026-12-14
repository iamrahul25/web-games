/** Title, description, social tags and structured data for the site pages that are not games. */
import type { Metadata } from "next";
import { breadcrumbLd } from "@/components/Breadcrumbs";
import { OG_SIZE } from "@/lib/og";
import { SITE } from "@/lib/site";

export interface SitePage {
  path: string;
  /** Without the site name: the root layout's template adds it. */
  title: string;
  description: string;
  keywords?: string[];
  /** The breadcrumb's last step, when the title is longer than the page's name. */
  crumb?: string;
}

export function pageMetadata({ path, title, description, keywords }: SitePage): Metadata {
  const full = `${title} · ${SITE.name}`;
  const images = [{ url: "/opengraph-image", ...OG_SIZE, alt: SITE.name }];
  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    // Without these a shared link would show the home page's title, text and address.
    openGraph: { siteName: SITE.name, locale: "en_US", type: "website", title: full, description, url: path, images },
    twitter: { card: "summary_large_image", title: full, description, images },
  };
}

/** WebPage and BreadcrumbList nodes of the page's JSON-LD graph. */
export function pageLd({ path, title, description, crumb = title }: SitePage) {
  const url = `${SITE.url}${path}`;
  return [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: `${title} · ${SITE.name}`,
      description,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE.url}/#website` },
      breadcrumb: { "@id": `${url}#breadcrumbs` },
    },
    breadcrumbLd(`${url}#breadcrumbs`, [
      { name: "Home", href: "/" },
      { name: crumb, href: path },
    ]),
  ];
}
