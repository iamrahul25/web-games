"use client";

// The home page's "All games" list. Until an order is saved here, the home page uses the one in src/games/home-order.ts,
// which is also what it shows before the saved one arrives.
import Link from "next/link";
import { useState } from "react";
import { homeOrder } from "@/games/home-order";
import { LIVE_GAMES } from "@/games/registry";
import type { ViewProps } from "../DeveloperApp";
import { Skeleton } from "../charts";
import { gameTitle } from "../meta";
import { ErrorBox } from "./common";
import { ChangedAt, GameTiles, IconButton, placeAt, SaveBar, useSavedList } from "./order-editor";

const toSlugs = (games: string[] | null) => homeOrder(LIVE_GAMES, games ?? undefined).map((g) => g.slug);

export function GameOrderView(props: Pick<ViewProps, "stamp" | "setBusy">) {
  const editor = useSavedList("all", toSlugs, props);
  const [q, setQ] = useState("");
  const { saved, list, change, saving } = editor;
  if (!saved) return editor.loadError ? <ErrorBox error={editor.loadError} retry={editor.load} /> : <Skeleton className="h-[600px]" />;

  const wanted = q.trim().toLowerCase();
  const isFound = (slug: string) => gameTitle(slug).toLowerCase().includes(wanted);
  const found = wanted ? list.filter(isFound).length : 0;
  const added = saved.games ? LIVE_GAMES.filter((g) => !saved.games!.includes(g.slug)) : [];

  const search = (text: string) => {
    setQ(text);
    const first = text.trim() && list.find((slug) => gameTitle(slug).toLowerCase().includes(text.trim().toLowerCase()));
    if (first) document.querySelector(`[data-slug="${CSS.escape(first)}"]`)?.scrollIntoView({ block: "center" });
  };

  return (
    <section className="dash-card min-w-0" aria-label="All games order">
      <header className="px-5 pt-4 pb-3">
        <h2 className="text-[15px] font-semibold">“All games” on the home page</h2>
        <p className="mt-0.5 text-xs text-(--d-sub)">
          <ChangedAt editor={editor} /> ·{" "}
          <Link href="/#games" target="_blank" className="font-medium text-(--d-accent) hover:underline">
            Open the home page ↗
          </Link>
        </p>
        <p className="mt-2 text-[13px] text-(--d-sub)">Drag a game to its new place, or type a number and press Enter.</p>
        {added.length > 0 && (
          <p className="mt-1 text-[13px] text-(--d-sub)">
            New since this order was saved, at the end: <span className="font-medium text-(--d-ink)">{added.map((g) => g.title).join(", ")}</span>
          </p>
        )}
      </header>
      {/* Four to a row on wide screens, like the home page. */}
      <GameTiles
        editor={editor}
        className="grid gap-2 border-t border-(--d-line) bg-(--d-hover) p-4 sm:grid-cols-2 xl:grid-cols-4"
        dim={(slug) => !isFound(slug)}
        action={(slug, at) => (
          <IconButton label={`Move ${gameTitle(slug)} to the top`} disabled={saving || at === 0} onClick={() => change(placeAt(list, slug, 0))} path="M5 4h14M12 20V9M6.5 14.5 12 9l5.5 5.5" />
        )}
      />
      <SaveBar editor={editor}>
        <div className="ml-auto flex items-center gap-3">
          <span role="status" className="text-xs text-(--d-sub)">
            {wanted && `${found} found`}
          </span>
          <input
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder="Find a game"
            aria-label="Find a game"
            className="h-9 w-48 rounded-lg bg-(--d-hover) px-3 text-sm ring-1 ring-(--d-line) outline-none focus:ring-(--d-accent)"
          />
        </div>
      </SaveBar>
    </section>
  );
}
