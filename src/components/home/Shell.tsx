"use client";

/** The frame the home, profile and leaderboard pages share: top bar, side menu, footer and the phone tab bar (look: home.css). */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import InstallAppButton, { InstallBanner } from "@/components/pwa/InstallAppButton";
import { playPath } from "@/games/links";
import { LIVE_GAMES } from "@/games/registry";
import { useSavedGames } from "@/lib/home-lists";
import { CATEGORIES, inGroup } from "./catalog";
import HomeFooter from "./HomeFooter";
import HomeTopBar from "./HomeTopBar";
import { Dice, HEART, HomeIcon, Icon, Solid, TrendIcon, TROPHY } from "./parts";
import "./home.css";

/** What the home page's All games grid is narrowed to. */
export type Filter = { kind: "mood" | "category"; id: string } | { kind: "saved" | "new" | "recent" } | { kind: "search"; query: string };

/** The home page with its grid already narrowed. HomeView reads this address when it opens. */
export function browseHref(f: Filter) {
  if (f.kind === "search") return `/?q=${encodeURIComponent(f.query)}#games`;
  return `/?show=${f.kind}${"id" in f ? `.${f.id}` : ""}#games`;
}

/** The filter an address asks for, if any. */
export function filterFrom(search: string): Filter | null {
  const params = new URLSearchParams(search);
  const query = params.get("q")?.trim();
  if (query) return { kind: "search", query: query.slice(0, 60) };
  const [kind, id] = (params.get("show") ?? "").split(".");
  if (kind === "saved" || kind === "new" || kind === "recent") return { kind };
  if (kind === "category" && CATEGORIES.some((c) => c.id === id)) return { kind, id };
  return null;
}

type Click = (e: React.MouseEvent) => void;

/** On the home page itself, links to its sections glide there instead of loading the page again. */
export interface OnHome {
  filter: Filter | null;
  browse: (f: Filter) => Click;
  jump: (id: string) => Click;
  search: (query: string) => void;
  recent: Click;
  toTop: Click;
}

export const randomPath = () => playPath(LIVE_GAMES[Math.floor(Math.random() * LIVE_GAMES.length)].slug);

export default function Shell({
  fontClass,
  home,
  page,
  children,
  after,
}: {
  fontClass: string;
  /** Given by the home page only. */
  home?: OnHome;
  /** The page this is, when the menus have a link to it. */
  page?: "profile" | "leaderboard";
  children: React.ReactNode;
  after?: React.ReactNode;
}) {
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const saved = useSavedGames();
  const playRandom = () => router.push(randomPath());
  const browse = (f: Filter) => ({ href: home ? "#games" : browseHref(f), onClick: home?.browse(f) });
  const section = (id: string) => ({ href: home ? `#${id}` : `/#${id}`, onClick: home?.jump(id) });

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [menu]);

  return (
    // Following any link closes the menu and the search, so neither is still open when the player comes back.
    <div
      className={`oo ${fontClass} ${menu ? "menu-open" : ""} ${searchOpen ? "s-open" : ""}`}
      onClick={(e) => {
        if (!(e.target as Element).closest("a")) return;
        setMenu(false);
        setSearchOpen(false);
      }}
    >
      <HomeTopBar
        menu={menu}
        onMenu={() => setMenu((m) => !m)}
        searchOpen={searchOpen}
        onSearchOpen={setSearchOpen}
        onSearch={(query) => (home ? home.search(query) : router.push(browseHref({ kind: "search", query })))}
        saved={browse({ kind: "saved" })}
        onRandom={playRandom}
        profile={page === "profile"}
        leaderboard={page === "leaderboard"}
      />

      <div className="shell">
        {menu && <button type="button" className="scrim" aria-label="Close menu" onClick={() => setMenu(false)} />}
        <div className="side-col">
          <nav className="side" id="browse-menu" aria-label="Browse">
            <SideLink label="Home" href="/" current={!!home} onClick={home?.toTop} icon={<HomeIcon />} />
            <SideLink
              label="Recently played"
              {...browse({ kind: "recent" })}
              {...(home && { onClick: home.recent })}
              icon={
                <Icon>
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </Icon>
              }
            />
            <SideLink
              label="New games"
              {...browse({ kind: "new" })}
              icon={
                <Icon>
                  <path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8zM19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z" />
                </Icon>
              }
            />
            <SideLink label="Trending" {...section("trending")} icon={<TrendIcon />} />
            <SideLink label="Leaderboard" href="/leaderboard" current={page === "leaderboard"} icon={<Solid d={TROPHY} className="tro" />} />
            <SideLink label="Saved games" {...browse({ kind: "saved" })} count={saved.size} icon={<Icon><path d={HEART} /></Icon>} />
            <hr />
            <span className="side-k">Categories</span>
            {CATEGORIES.map((c) => (
              <SideLink
                key={c.id}
                label={c.name}
                on={home?.filter?.kind === "category" && home.filter.id === c.id}
                {...browse({ kind: "category", id: c.id })}
                count={LIVE_GAMES.filter((g) => inGroup(g, c)).length}
                icon={<Icon><path d={c.path} /></Icon>}
              />
            ))}
            {/* Only there when the browser can install the site. */}
            <InstallAppButton size={22} labelClassName="lbl" />
          </nav>
        </div>

        <main className="main">{children}</main>
      </div>

      <HomeFooter category={(id) => browse({ kind: "category", id })} about={section("about")} />

      <nav className="tabbar" aria-label="Main">
        <Link className={home && "on"} href="/" aria-current={home && "page"} onClick={home?.toTop}>
          <HomeIcon />
          Home
        </Link>
        <button type="button" aria-expanded={menu} aria-controls="browse-menu" onClick={() => setMenu((m) => !m)}>
          <Icon>
            <rect x="3" y="3" width="7" height="7" rx="2" />
            <rect x="14" y="3" width="7" height="7" rx="2" />
            <rect x="3" y="14" width="7" height="7" rx="2" />
            <rect x="14" y="14" width="7" height="7" rx="2" />
          </Icon>
          Categories
        </button>
        <button type="button" aria-label="Play a random game" onClick={playRandom}>
          <span className="rb">
            <Dice />
          </span>
          Random
        </button>
        <NavLink {...section("trending")}>
          <TrendIcon />
          Trending
        </NavLink>
        <Link className={page === "leaderboard" ? "on" : undefined} href="/leaderboard" aria-current={page === "leaderboard" ? "page" : undefined}>
          <Solid d={TROPHY} />
          Leaderboard
        </Link>
      </nav>

      {/* Phones have no room for an install button, so the offer is a dismissible banner instead. */}
      <InstallBanner className="oo-install" />
      {after}
    </div>
  );
}

/** A link to a section of this page (plain) or to another page (Next's). */
export function NavLink({ href, ...props }: React.ComponentProps<"a"> & { href: string }) {
  return href.startsWith("#") ? <a href={href} {...props} /> : <Link href={href} {...props} />;
}

/** One line of the side menu. Closed, the menu shows only the icon, so the name is also its label and tooltip. */
function SideLink({
  label,
  href,
  icon,
  count,
  current,
  on,
  onClick,
}: {
  label: string;
  href: string;
  icon: React.ReactNode;
  count?: number;
  current?: boolean;
  on?: boolean;
  onClick?: Click;
}) {
  return (
    <NavLink href={href} className={current || on ? "on" : undefined} title={label} aria-label={label} aria-current={current ? "page" : on ? "true" : undefined} onClick={onClick}>
      {icon}
      <span className="lbl">{label}</span>
      {count !== undefined && <span className="cnt">{count}</span>}
    </NavLink>
  );
}
