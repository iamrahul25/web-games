"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { RECENT_KEY } from "@/components/home/HomeHeader";
import { groupedGames } from "@/games/groups";
import { playPath } from "@/games/links";
import { LIVE_GAMES, type GameEntry } from "@/games/registry";
import { hideFromContinue, useHiddenGames, useSavedGames } from "@/lib/home-lists";
import { fmt } from "@/lib/player/board";
import { useStats } from "@/lib/player/hooks";
import { readResume } from "@/lib/resume";
import { FAQ, GAMES_QUESTION, SITE } from "@/lib/site";
import { CATEGORIES, inGroup, MOODS, NEW_GAMES, TOP_GAMES } from "./catalog";
import { searchGames } from "./HomeTopBar";
import { Chevron, Cross, GameCard, Icon, Scene, Solid } from "./parts";
import Shell, { filterFrom, type Filter } from "./Shell";

type Sort = "rec" | "az" | "lv";

const noopSubscribe = () => () => {};
function readRecent() {
  try {
    return localStorage.getItem(RECENT_KEY);
  } catch {
    return null;
  }
}

const motion = (): ScrollBehavior => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: motion(), block: "start" });

export default function HomeView({ fontClass, children }: { fontClass: string; children?: React.ReactNode }) {
  const [filter, setFilter] = useState<Filter | null>(null);
  const [sort, setSort] = useState<Sort>("rec");
  const saved = useSavedGames();
  const hidden = useHiddenGames();
  const { stats } = useStats();
  const recentSlug = useSyncExternalStore(noopSubscribe, readRecent, () => null);

  // Games the player has opened or played, latest first.
  const played = useMemo(() => {
    const slugs = new Set([...(recentSlug ? [recentSlug] : []), ...(stats?.games.map((g) => g.slug) ?? [])]);
    return [...slugs].map((s) => LIVE_GAMES.find((g) => g.slug === s)).filter((g): g is GameEntry => !!g);
  }, [recentSlug, stats]);
  const unfinished = played.filter((g) => !hidden.has(g.slug)).slice(0, 8);

  // A search or menu choice made on another page arrives in the address (browseHref).
  useEffect(() => {
    const wanted = filterFrom(location.search);
    if (!wanted) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL once on arrival
    setFilter(wanted);
    history.replaceState(null, "", "/#games");
    requestAnimationFrame(() => document.getElementById("games")?.scrollIntoView({ block: "start" }));
  }, []);

  /** Click handler for a link to the grid: narrows it, then glides there. */
  const open = (next: Filter | null) => (e: React.MouseEvent) => {
    e.preventDefault();
    setFilter(next);
    requestAnimationFrame(() => scrollToId("games"));
  };
  /** Click handler for a link to another section of this page. */
  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    requestAnimationFrame(() => scrollToId(id));
  };
  const toTop = (e: React.MouseEvent) => {
    e.preventDefault();
    scrollTo({ top: 0, behavior: motion() });
  };

  let title = "All games";
  let empty = "";
  let list = LIVE_GAMES;
  if (filter?.kind === "mood" || filter?.kind === "category") {
    const group = (filter.kind === "mood" ? MOODS : CATEGORIES).find((g) => g.id === filter.id)!;
    title = group.name;
    list = LIVE_GAMES.filter((g) => inGroup(g, group));
  } else if (filter?.kind === "saved") {
    title = "Saved games";
    empty = "No saved games yet. Tap the heart on any game to keep it here.";
    list = LIVE_GAMES.filter((g) => saved.has(g.slug));
  } else if (filter?.kind === "new") {
    title = "New games";
    list = NEW_GAMES;
  } else if (filter?.kind === "recent") {
    title = "Recently played";
    empty = "Games you play will show up here.";
    list = played;
  } else if (filter?.kind === "search") {
    title = `Results for “${filter.query}”`;
    empty = "No game matches that yet. Try Puzzle, Logic or Relaxing.";
    list = searchGames(filter.query);
  }
  if (sort === "az") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "lv") list = [...list].sort((a, b) => (b.levels ?? 0) - (a.levels ?? 0));

  return (
    <Shell
      fontClass={fontClass}
      home={{
        filter,
        browse: open,
        jump,
        search: (query) => {
          setFilter({ kind: "search", query });
          requestAnimationFrame(() => scrollToId("games"));
        },
        recent: unfinished.length ? jump("continue") : open({ kind: "recent" }),
        toTop,
      }}
      after={children}
    >
      <section className="intro" aria-labelledby="oo-h1">
        <span className="i-dots" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
        <h1 id="oo-h1">
          <span className="sr">50+ free games. Play in one click.</span>
          <span className="h1v" aria-hidden>
            <span className="w w1">
              <b className="pop">
                <i>5</i>
                <i>0</i>
                <i>+</i>
              </b>{" "}
              free games.
            </span>{" "}
            <span className="w w2">
              Play in <mark>one click.</mark>
            </span>
          </span>
        </h1>
        <p className="i-sub">No downloads. No sign-up. Works on your phone, tablet and computer.</p>
      </section>

      <nav className="moods" id="categories" aria-label="Pick a mood">
        {MOODS.map((m, i) => {
          const on = filter?.kind === "mood" && filter.id === m.id;
          return (
            <a key={m.id} className={`mood md${i + 1} ${on ? "on" : ""}`} href="#games" aria-current={on ? "true" : undefined} onClick={open(on ? null : { kind: "mood", id: m.id })}>
              <span className="art" aria-hidden>
                <svg viewBox="0 0 24 24">
                  <path d={m.path} fill="currentColor" fillRule="evenodd" />
                </svg>
              </span>
              <span>{m.name}</span>
            </a>
          );
        })}
      </nav>

      <section className="sec" id="trending" aria-labelledby="oo-top">
        <div className="sec-h">
          <h2 id="oo-top">Trending games</h2>
        </div>
        <div className="mosaic">
          {TOP_GAMES.map(({ game, big, blurb }, i) => (
            <Link
              key={game.slug}
              className={`mt ${big ?? ""}`}
              href={playPath(game.slug)}
              aria-label={`Trending number ${i + 1}: ${game.title}`}
              style={big === "big big2" ? { background: "#B91C1C" } : undefined}
            >
              <Scene slug={game.slug} />
              <span className="rk">#{i + 1}</span>
              <span className="cap">
                <span>
                  <span className={big && "cap-n"}>{game.title}</span>
                  {blurb && <span className="cap-d">{blurb}</span>}
                </span>
                {big && (
                  <span className="cap-p">
                    <Solid d="M7 4v16l13-8z" className="ic-s" />
                    Play
                  </span>
                )}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {unfinished.length > 0 && (
        <section className="sec" id="continue" aria-labelledby="oo-cont">
          <div className="sec-h">
            <h2 id="oo-cont">Continue playing</h2>
            <span className="sec-s">Pick up where you left off</span>
          </div>
          <div className="cpr">
            {unfinished.map((g) => (
              <ContinueCard key={g.slug} g={g} best={stats?.games.find((s) => s.slug === g.slug)?.best ?? 0} />
            ))}
          </div>
        </section>
      )}

      <section className="sec" id="games" aria-labelledby="oo-all">
        <div className="allh">
          <h2 id="oo-all">{title}</h2>
          <span className="sec-s" role="status">
            {list.length} {list.length === 1 ? "game" : "games"}
          </span>
          {filter && (
            <button type="button" className="fchip" aria-label="Clear filter and show all games" onClick={() => setFilter(null)}>
              Show all
              <span>
                <Cross />
              </span>
            </button>
          )}
          <label className="sort">
            <span>Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="rec">Recommended</option>
              <option value="az">A to Z</option>
              <option value="lv">Most levels</option>
            </select>
          </label>
        </div>
        <div className="grid">
          {list.map((g) => (
            <GameCard key={g.slug} g={g} saved={saved.has(g.slug)} />
          ))}
        </div>
        {!list.length && <p className="none">{empty}</p>}
      </section>

      <section className="sec" id="about" aria-labelledby="oo-about">
        <div className="sec-h">
          <h2 id="oo-about">About {SITE.name}</h2>
        </div>
        <p className="about-p">{SITE.summary}</p>
      </section>

      <section className="sec" aria-labelledby="oo-faq">
        <div className="sec-h">
          <h2 id="oo-faq">Frequently asked questions</h2>
        </div>
        <div className="faq">
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>
                <h3>{f.q}</h3>
                <Icon width={2.4}>
                  <path d="M6 9l6 6 6-6" />
                </Icon>
              </summary>
              {f.q === GAMES_QUESTION ? <GameList /> : <p>{f.a}</p>}
            </details>
          ))}
        </div>
      </section>
    </Shell>
  );
}

/** Every game by kind, as links. */
const GameList = () => (
  <div className="gl">
    <p>There are {LIVE_GAMES.length} free games right now, and more are added regularly.</p>
    {groupedGames().map(({ heading, games }) => (
      <section key={heading}>
        <h4>{heading}</h4>
        <ul>
          {games.map((g) => (
            <li key={g.slug}>
              <Link href={playPath(g.slug)}>{g.title}</Link>
            </li>
          ))}
        </ul>
      </section>
    ))}
  </div>
);

/** A game in progress. Only ever rendered in the browser, where its saved progress can be read. */
function ContinueCard({ g, best }: { g: GameEntry; best: number }) {
  const at = g.levels ? readResume(g.slug, g.levels) : null;
  const done = at && at.solved >= at.total;
  const action = at && !done ? `Play level ${at.level}` : "Play again";
  return (
    <div className="cp">
      <Link className="cp-m" href={playPath(g.slug)} aria-label={`Continue ${g.title}: ${action.toLowerCase()}`}>
        <span className="cp-a">
          <Scene slug={g.slug} />
        </span>
        <span className="cp-t">
          <span className="cp-n">{g.title}</span>
          <span className="cp-r">
            <span className="cp-l">{done ? `All ${at.total} levels done` : at ? `Level ${at.level} of ${at.total}` : best ? `Best score ${fmt(best)}` : "Endless game"}</span>
            <span className="cp-go">
              {at && !done ? "Play" : "Play again"}
              <Chevron className="ic-s" />
            </span>
          </span>
          {at && (
            <span className="cp-bar">
              <i style={{ width: `${Math.round((at.solved / at.total) * 100)}%` }} />
            </span>
          )}
        </span>
      </Link>
      <button type="button" className="ib cp-x" aria-label={`Remove ${g.title} from Continue playing`} onClick={() => hideFromContinue(g.slug)}>
        <Cross />
      </button>
    </div>
  );
}
