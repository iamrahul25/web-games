"use client";

// The whole website on one page: the route tree and a flow diagram, from src/app/developer/site-map.ts. The same map
// is written into README.md and docs/site-flow.mmd by `npm run gen:sitemap`.
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { currentTheme, THEME_EVENT, type Theme } from "@/lib/theme";
import { LIVE_GAMES } from "@/games/registry";
import { SITE_FLOW, SITE_TREE, allNodes, treeText, type SiteNode } from "../../site-map";
import { REACT_GAMES } from "@/games/saves";
import { Stat } from "./common";

const METHOD_STYLE: Record<NonNullable<SiteNode["method"]>, string> = {
  GET: "bg-sky-500/12 text-sky-600",
  POST: "bg-emerald-500/12 text-emerald-600",
  PUT: "bg-amber-500/15 text-amber-700",
  PATCH: "bg-violet-500/12 text-violet-600",
  DELETE: "bg-rose-500/12 text-rose-600",
};

const KIND_LABEL: Partial<Record<SiteNode["kind"], string>> = {
  file: "generated",
  hash: "view",
  redirect: "redirect",
  rewrite: "rewrite",
  static: "static",
};

/** Ids are the chain of paths from the root, so the same path can appear twice (a React game and its guide). */
const idOf = (parent: string, n: SiteNode) => `${parent}/${n.path}`;

function collectIds(n: SiteNode, parent: string, pick: (n: SiteNode) => boolean, out: Set<string>) {
  const id = idOf(parent, n);
  if (n.children?.length && pick(n)) out.add(id);
  n.children?.forEach((c) => collectIds(c, id, pick, out));
  return out;
}

const matches = (n: SiteNode, q: string): boolean =>
  `${n.method ?? ""} ${n.path} ${n.note} ${n.file ?? ""}`.toLowerCase().includes(q) || !!n.children?.some((c) => matches(c, q));

export function SiteMapView() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(() => collectIds(SITE_TREE, "", (n) => !n.folded, new Set()));
  const [copied, setCopied] = useState<string | null>(null);

  const stats = useMemo(() => {
    const nodes = allNodes();
    return {
      pages: nodes.filter((n) => n.kind === "page" && n.file).length,
      endpoints: nodes.filter((n) => n.method).length,
      redirects: nodes.filter((n) => n.kind === "redirect").length,
    };
  }, []);

  const toggle = (id: string) =>
    setOpen((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      setCopied("failed");
    }
  };

  const query = q.trim().toLowerCase();

  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-sm text-(--d-sub)">
        Every page, generated file, redirect and API endpoint of the site, and how they connect. It comes from{" "}
        <code className="font-mono text-[12.5px] text-(--d-ink)">src/app/developer/site-map.ts</code>; <code className="font-mono text-[12.5px] text-(--d-ink)">npm run gen:sitemap</code> copies it into
        the README and <code className="font-mono text-[12.5px] text-(--d-ink)">docs/site-flow.mmd</code>.
      </p>

      <section className="dash-card grid grid-cols-2 gap-5 p-5 sm:grid-cols-5">
        <Stat label="Page routes" value={String(stats.pages)} sub="page.tsx files" />
        <Stat label="Live games" value={String(LIVE_GAMES.length)} sub="a guide + a play page each" />
        <Stat label="React games" value={String(REACT_GAMES.length)} sub="the rest are in public/" />
        <Stat label="API endpoints" value={String(stats.endpoints)} sub="backend/, oolo.cloud" />
        <Stat label="Redirects" value={String(stats.redirects)} sub="next.config.ts" />
      </section>

      <section className="dash-card min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-(--d-line) px-5 pt-4 pb-3">
          <div>
            <h2 className="text-[15px] font-semibold">Route tree</h2>
            <Legend />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Find a route or file"
              aria-label="Find a route or file"
              className="h-9 w-52 rounded-lg bg-(--d-hover) px-3 text-sm ring-1 ring-(--d-line) outline-none focus:ring-(--d-accent)"
            />
            <ToolButton onClick={() => setOpen(collectIds(SITE_TREE, "", () => true, new Set()))}>Expand all</ToolButton>
            <ToolButton onClick={() => setOpen(new Set([idOf("", SITE_TREE)]))}>Collapse all</ToolButton>
            <ToolButton onClick={() => copy("tree", treeText())}>{copied === "tree" ? "Copied" : "Copy as text"}</ToolButton>
          </div>
        </header>
        <div className="dash-tree overflow-x-auto px-4 py-3 text-sm">
          {query && !matches(SITE_TREE, query) ? (
            <p className="px-1 py-6 text-center text-(--d-sub)">Nothing matches “{q}”.</p>
          ) : (
            <Tree node={SITE_TREE} parent="" open={open} toggle={toggle} query={query} />
          )}
        </div>
      </section>

      <section className="dash-card min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-(--d-line) px-5 pt-4 pb-3">
          <div>
            <h2 className="text-[15px] font-semibold">Flow</h2>
            <p className="mt-0.5 text-xs text-(--d-sub)">
              How players, search engines and admins move through the site, and where data goes. Dotted lines are third parties.
            </p>
          </div>
          <ToolButton onClick={() => copy("flow", SITE_FLOW)}>{copied === "flow" ? "Copied" : "Copy Mermaid"}</ToolButton>
        </header>
        <FlowDiagram />
      </section>
      {copied === "failed" && (
        <p className="text-sm text-rose-600" role="status">
          Couldn&apos;t copy: the clipboard isn&apos;t available here.
        </p>
      )}
    </div>
  );
}

function ToolButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="h-9 rounded-lg px-3 text-[13px] font-medium whitespace-nowrap ring-1 ring-(--d-line) hover:bg-(--d-hover)">
      {children}
    </button>
  );
}

function Legend() {
  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-(--d-sub)">
      <span className="inline-flex items-center gap-1.5">
        <Dot className="bg-emerald-500" /> in sitemap.xml
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Badge className="bg-amber-500/15 text-amber-700">admin</Badge> admins only
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Badge className="bg-sky-500/12 text-sky-600">signed-in</Badge> needs sign-in
      </span>
    </p>
  );
}

function Dot({ className }: { className: string }) {
  return <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${className}`} aria-hidden />;
}

function Badge({ className, children }: { className: string; children: ReactNode }) {
  return <span className={`inline-flex shrink-0 items-center rounded px-1.5 py-px text-[10.5px] leading-4 font-semibold tracking-wide ${className}`}>{children}</span>;
}

function Tree({ node, parent, open, toggle, query }: { node: SiteNode; parent: string; open: Set<string>; toggle: (id: string) => void; query: string }) {
  const id = idOf(parent, node);
  const kids = (node.children ?? []).filter((c) => !query || matches(c, query));
  const expanded = kids.length > 0 && (query ? true : open.has(id));
  return (
    <>
      <Row node={node} expanded={expanded} hasKids={kids.length > 0} onToggle={() => toggle(id)} />
      {expanded && (
        <ul>
          {kids.map((c) => (
            <li key={idOf(id, c)}>
              <Tree node={c} parent={id} open={open} toggle={toggle} query={query} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Row({ node: n, expanded, hasKids, onToggle }: { node: SiteNode; expanded: boolean; hasKids: boolean; onToggle: () => void }) {
  const group = n.kind === "group";
  const label = (
    <span className={group ? "font-semibold text-(--d-ink)" : "font-mono text-[12.5px] text-(--d-ink)"}>
      {n.path}
      {group && n.children && <span className="ml-1.5 font-normal text-(--d-faint)">{n.children.length}</span>}
    </span>
  );
  return (
    <div className="dash-tree-row flex min-h-[34px] items-start gap-1.5 rounded-md py-[7px] pr-2 hover:bg-(--d-hover)">
      {hasKids ? (
        <button type="button" onClick={onToggle} aria-expanded={expanded} aria-label={`${expanded ? "Collapse" : "Expand"} ${n.path}`} className="mt-px -ml-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-(--d-faint) hover:text-(--d-ink)">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`transition-transform ${expanded ? "rotate-90" : ""}`}>
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      ) : (
        <span className="w-4 shrink-0" />
      )}
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="inline-flex items-center gap-1.5">
          {n.method && <Badge className={METHOD_STYLE[n.method]}>{n.method}</Badge>}
          {n.href ? (
            <a href={n.href} className="hover:underline hover:decoration-(--d-faint) hover:underline-offset-2">
              {label}
            </a>
          ) : (
            label
          )}
          {n.indexed && <Dot className="bg-emerald-500" />}
          {n.access === "admin" && <Badge className="bg-amber-500/15 text-amber-700">admin</Badge>}
          {n.access === "signed-in" && <Badge className="bg-sky-500/12 text-sky-600">signed-in</Badge>}
          {KIND_LABEL[n.kind] && <Badge className="bg-(--d-hover) text-(--d-sub) ring-1 ring-(--d-line)">{KIND_LABEL[n.kind]}</Badge>}
        </span>
        <span className="min-w-[12rem] flex-1 text-[13px] text-(--d-sub)">{n.note}</span>
        {n.file && <code className="hidden shrink-0 font-mono text-[11px] text-(--d-faint) md:inline">{n.file}</code>}
      </div>
    </div>
  );
}

// ---- Flow diagram ------------------------------------------------------------------------------------------------

/** Mermaid colours that match the dashboard in each theme. */
const MERMAID_THEME: Record<Theme, Record<string, string>> = {
  light: {
    background: "#ffffff",
    primaryColor: "#ffffff",
    primaryBorderColor: "#c4c7cf",
    primaryTextColor: "#16161b",
    secondaryColor: "#eef4fe",
    tertiaryColor: "#f4f5f7",
    lineColor: "#8b8b96",
    textColor: "#16161b",
    clusterBkg: "#f7f8fa",
    clusterBorder: "#dcdee3",
    edgeLabelBackground: "#ffffff",
  },
  dark: {
    background: "#141418",
    primaryColor: "#1c1c21",
    primaryBorderColor: "#3a3a43",
    primaryTextColor: "#f2f2f4",
    secondaryColor: "#1b2433",
    tertiaryColor: "#0f0f12",
    lineColor: "#74747e",
    textColor: "#f2f2f4",
    clusterBkg: "#0f0f12",
    clusterBorder: "#2c2c33",
    edgeLabelBackground: "#141418",
  },
};

/** The theme in effect, kept up to date when the toggle or the device setting changes it. */
function useTheme(): Theme | null {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    const sync = () => setTheme(currentTheme());
    sync();
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", sync);
    window.addEventListener(THEME_EVENT, sync);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener(THEME_EVENT, sync);
    };
  }, []);
  return theme;
}

let renders = 0;

function FlowDiagram() {
  const theme = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | string>("loading");

  useEffect(() => {
    if (!theme) return;
    let live = true;
    (async () => {
      // Mermaid is large, so it loads only when this view opens.
      const { default: mermaid } = await import("mermaid");
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        themeVariables: { ...MERMAID_THEME[theme], fontFamily: "inherit", fontSize: "14px" },
        flowchart: { curve: "basis", padding: 12, nodeSpacing: 36, rankSpacing: 52 },
      });
      const { svg } = await mermaid.render(`site-flow-${++renders}`, SITE_FLOW);
      if (!live || !box.current) return;
      // Mermaid's own output from our own source, sanitised by securityLevel "strict".
      box.current.innerHTML = svg;
      setState("ready");
    })().catch((e: unknown) => live && setState(e instanceof Error ? e.message : String(e)));
    return () => {
      live = false;
    };
  }, [theme]);

  return (
    <div className="relative min-h-64 overflow-x-auto p-5">
      <div ref={box} className="dash-flow mx-auto flex justify-center" aria-label="Flow diagram of the site" role="img" />
      {state === "loading" && <div className="dash-skeleton absolute inset-5" aria-hidden />}
      {state !== "loading" && state !== "ready" && (
        <p className="text-center text-sm text-rose-600" role="alert">
          The diagram couldn&apos;t be drawn: {state}
        </p>
      )}
    </div>
  );
}
