"use client";

// The /developer page: an analytics dashboard for admins, plus this browser's testing tools for everyone.
// Views live in the URL hash (#games/water-sort), so the back button and links work without new routes.
import Link from "next/link";
import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";
import { anonId } from "@/lib/telemetry";
import { API, ApiError, api } from "./api";
import "./dashboard.css";
import { GameDetailView } from "./views/GameDetail";
import { GamesView } from "./views/Games";
import { HealthView } from "./views/Health";
import { LiveView } from "./views/Live";
import { OverviewView } from "./views/Overview";
import { PlayerDetailView, PlayersView } from "./views/Players";
import { ToolsView } from "./views/Tools";
import { day as fmtDay, longDay } from "./format";
import { gameTitle } from "./meta";

type Tab = "overview" | "games" | "players" | "live" | "health" | "tools";
export interface Route {
  tab: Tab;
  id?: string;
}
export interface ViewProps {
  days: number;
  stamp: number;
  go: (hash: string) => void;
  setBusy: (busy: boolean) => void;
}

type Auth =
  | { state: "loading" }
  | { state: "admin"; user: { email: string; name: string; picture: string } }
  | { state: "signed-out" }
  | { state: "forbidden"; email?: string }
  | { state: "offline"; message: string };

const TABS: Tab[] = ["overview", "games", "players", "live", "health", "tools"];
const RANGES = [
  [1, "Today"],
  [7, "7 days"],
  [30, "30 days"],
  [90, "90 days"],
] as const;

function parseHash(hash: string): Route {
  const [tab, ...rest] = hash.replace(/^#\/?/, "").split("/");
  const id = rest.join("/") ? decodeURIComponent(rest.join("/")) : undefined;
  return TABS.includes(tab as Tab) ? { tab: tab as Tab, id } : { tab: "overview" };
}

const Icon = {
  overview: <path d="M3 13h7V3H3v10zm0 8h7v-6H3v6zm11 0h7V11h-7v10zm0-18v6h7V3h-7z" />,
  games: (
    <path d="M7 6h10a5 5 0 0 1 5 5v1a5 5 0 0 1-9 3h-2a5 5 0 0 1-9-3v-1a5 5 0 0 1 5-5zm1 3v2H6v2h2v2h2v-2h2v-2h-2V9H8zm8.5 1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" />
  ),
  players: (
    <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-3.3 0-7 1.6-7 4v3h14v-3c0-2.4-3.7-4-7-4zm8-2a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm1 2h-1.1c1.3 1 2.1 2.3 2.1 4v3h3v-3c0-2-2.4-3.5-4-4z" />
  ),
  live: <path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6.3 6.3l1.4 1.4a6 6 0 0 0 0 8.6l-1.4 1.4a8 8 0 0 1 0-11.4zm11.4 0a8 8 0 0 1 0 11.4l-1.4-1.4a6 6 0 0 0 0-8.6l1.4-1.4zM3.5 3.5l1.4 1.4a10 10 0 0 0 0 14.2l-1.4 1.4a12 12 0 0 1 0-17zm17 0a12 12 0 0 1 0 17l-1.4-1.4a10 10 0 0 0 0-14.2l1.4-1.4z" />,
  health: <path d="M12 2C6.5 2 2 4 2 6.5v11C2 20 6.5 22 12 22s10-2 10-4.5v-11C22 4 17.5 2 12 2zm0 2c4.4 0 8 1.4 8 2.5S16.4 9 12 9 4 7.6 4 6.5 7.6 4 12 4zm8 13.5c0 1.1-3.6 2.5-8 2.5s-8-1.4-8-2.5v-2.3c1.8 1.1 4.7 1.8 8 1.8s6.2-.7 8-1.8v2.3zm0-5c0 1.1-3.6 2.5-8 2.5s-8-1.4-8-2.5V9.2C5.8 10.3 8.7 11 12 11s6.2-.7 8-1.8v2.3z" />,
  tools: <path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z" />,
};

const LABEL: Record<Tab, string> = {
  overview: "Overview",
  games: "Games",
  players: "Players",
  live: "Live",
  health: "Data health",
  tools: "Testing tools",
};

const ANALYTICS: Tab[] = ["overview", "games", "players", "live", "health"];

export default function DeveloperApp() {
  const [route, setRoute] = useState<Route>({ tab: "overview" });
  const [days, setDays] = useState(7);
  const [stamp, setStamp] = useState(0);
  const [busy, setBusy] = useState(false);
  const [auth, setAuth] = useState<Auth>({ state: "loading" });
  const [today, setToday] = useState("");
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setRoute(parseHash(window.location.hash));
    sync();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the date is read once on load, not during render
    setToday(new Date().toISOString().slice(0, 10));
    const saved = Number(localStorage.getItem("oolo.dash.days"));
    if ([1, 7, 30, 90].includes(saved)) setDays(saved);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const checkAuth = useCallback(async () => {
    try {
      const { user } = await api<{ user: { email: string; name: string; picture: string } }>("/api/admin/me");
      setAuth({ state: "admin", user });
    } catch (e) {
      const err = e as ApiError;
      if (err.status === 401) setAuth({ state: "signed-out" });
      else if (err.status === 403) {
        const me = await api<{ user: { email: string } }>("/api/auth/me").catch(() => null);
        setAuth({ state: "forbidden", email: me?.user.email });
      } else setAuth({ state: "offline", message: err.message });
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one check on load
    checkAuth();
  }, [checkAuth]);

  const go = useCallback((hash: string) => {
    window.location.hash = hash;
    mainRef.current?.scrollTo({ top: 0 });
  }, []);

  const pickDays = (d: number) => {
    setDays(d);
    localStorage.setItem("oolo.dash.days", String(d));
  };

  const signOut = async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    setAuth({ state: "signed-out" });
  };

  const props: ViewProps = { days, stamp, go, setBusy };
  const analytics = ANALYTICS.includes(route.tab);
  const showRange = ["overview", "games", "players"].includes(route.tab) && !(route.tab === "players" && route.id);

  let title: ReactNode = LABEL[route.tab];
  let crumb: { label: string; hash: string } | null = null;
  if (route.tab === "games" && route.id) {
    title = gameTitle(route.id);
    crumb = { label: "Games", hash: "games" };
  }
  if (route.tab === "players" && route.id) {
    title = "Player";
    crumb = { label: "Players", hash: "players" };
  }

  let view: ReactNode;
  if (analytics && auth.state !== "admin") view = <Gate auth={auth} onSignedIn={checkAuth} onSignOut={signOut} />;
  else if (route.tab === "overview") view = <OverviewView {...props} />;
  else if (route.tab === "games") view = route.id ? <GameDetailView {...props} slug={route.id} /> : <GamesView {...props} />;
  else if (route.tab === "players") view = route.id ? <PlayerDetailView {...props} anonId={route.id} /> : <PlayersView {...props} />;
  else if (route.tab === "live") view = <LiveView {...props} />;
  else if (route.tab === "health") view = <HealthView {...props} />;
  else view = <ToolsView />;

  const from = today ? new Date(Date.parse(`${today}T00:00:00Z`) - (days - 1) * 86400000).toISOString().slice(0, 10) : "";

  return (
    <div className="dash flex h-dvh bg-(--d-page) text-(--d-ink)">
      {/* Sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-(--d-line) bg-(--d-side) lg:flex">
        <div className="flex h-16 items-center gap-2.5 px-5">
          <Link href="/" className="flex items-center gap-2" title="Back to Oolo Games">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="dash-logo-light h-6 w-auto" src="/home/logo-light.svg" alt="oolo" width={67} height={24} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="dash-logo-dark h-6 w-auto" src="/home/logo-dark.svg" alt="oolo" width={67} height={24} />
          </Link>
          <span className="rounded-md bg-(--d-accent-wash) px-1.5 py-0.5 text-[11px] font-semibold text-(--d-accent)">Developer</span>
        </div>
        <nav className="flex-1 space-y-0.5 px-3 py-2" aria-label="Dashboard">
          <p className="px-3 pt-2 pb-1.5 text-[11px] font-semibold tracking-wide text-(--d-faint) uppercase">Analytics</p>
          {ANALYTICS.map((t) => (
            <NavItem key={t} tab={t} active={route.tab === t} />
          ))}
          <p className="px-3 pt-5 pb-1.5 text-[11px] font-semibold tracking-wide text-(--d-faint) uppercase">This browser</p>
          <NavItem tab="tools" active={route.tab === "tools"} />
        </nav>
        <div className="border-t border-(--d-line) p-3">
          {auth.state === "admin" ? (
            <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
              {auth.user.picture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={auth.user.picture} alt="" className="h-8 w-8 rounded-full" referrerPolicy="no-referrer" />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-(--d-accent-wash) text-sm font-semibold text-(--d-accent)">
                  {(auth.user.name || auth.user.email).charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{auth.user.name || "Admin"}</div>
                <div className="truncate text-xs text-(--d-faint)">{auth.user.email}</div>
              </div>
              <button type="button" onClick={signOut} title="Sign out" aria-label="Sign out" className="rounded-md p-1.5 text-(--d-faint) hover:bg-(--d-hover) hover:text-(--d-ink)">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                </svg>
              </button>
            </div>
          ) : (
            <p className="px-2 text-xs text-(--d-faint)">{API ? `API: ${API.replace(/^https?:\/\//, "")}` : "API address not set"}</p>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="z-10 border-b border-(--d-line) bg-(--d-card)/85 backdrop-blur">
          <div className="flex min-h-16 flex-wrap items-center gap-x-4 gap-y-2.5 px-4 py-2.5 sm:px-5 lg:px-8">
            <div className="min-w-0 flex-1">
              {crumb && (
                <button type="button" onClick={() => go(crumb.hash)} className="text-xs text-(--d-sub) hover:text-(--d-ink)">
                  ← {crumb.label}
                </button>
              )}
              <h1 className="truncate text-xl font-semibold tracking-tight">{title}</h1>
              {showRange && auth.state === "admin" && today && (
                <p className="truncate text-xs text-(--d-faint)">
                  {days === 1 ? longDay(today) : `${fmtDay(from)} – ${fmtDay(today)}`} · UTC days
                </p>
              )}
            </div>
            {showRange && auth.state === "admin" && (
              <div role="radiogroup" aria-label="Date range" className="order-last flex w-full rounded-lg bg-(--d-hover) p-0.5 ring-1 ring-(--d-line) sm:order-none sm:w-auto">
                {RANGES.map(([d, label]) => (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={days === d}
                    onClick={() => pickDays(d)}
                    className={`flex-1 rounded-md px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition sm:flex-none ${days === d ? "bg-(--d-card) text-(--d-ink) shadow-sm ring-1 ring-(--d-line)" : "text-(--d-sub) hover:text-(--d-ink)"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            <div className="flex shrink-0 items-center gap-2">
              {analytics && auth.state === "admin" && (
                <button
                  type="button"
                  onClick={() => setStamp((s) => s + 1)}
                  title="Refresh"
                  aria-label="Refresh"
                  className="flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-(--d-line) hover:bg-(--d-hover)"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={busy ? "animate-spin" : ""}>
                    <path d="M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6" />
                  </svg>
                </button>
              )}
              <ThemeToggle size={16} className="flex h-9 w-9 items-center justify-center rounded-lg ring-1 ring-(--d-line) hover:bg-(--d-hover)" />
            </div>
          </div>
          {/* Tabs for small screens */}
          <nav className="flex gap-1 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:hidden" aria-label="Dashboard">
            {TABS.map((t) => (
              <a
                key={t}
                href={`#${t}`}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium ${route.tab === t ? "bg-(--d-accent-wash) text-(--d-accent)" : "text-(--d-sub)"}`}
              >
                {LABEL[t]}
              </a>
            ))}
          </nav>
        </header>

        <main ref={mainRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1480px] px-5 py-6 lg:px-8">{view}</div>
        </main>
      </div>
    </div>
  );
}

function NavItem({ tab, active }: { tab: Tab; active: boolean }) {
  return (
    <a
      href={`#${tab}`}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${active ? "bg-(--d-accent-wash) text-(--d-accent)" : "text-(--d-sub) hover:bg-(--d-hover) hover:text-(--d-ink)"}`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        {Icon[tab]}
      </svg>
      {LABEL[tab]}
      {tab === "live" && <span className="dash-live-dot ml-auto" aria-hidden />}
    </a>
  );
}

// ---- Sign-in gate -----------------------------------------------------------------------------------------------

interface GoogleId {
  accounts: {
    id: {
      initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void;
      renderButton: (el: HTMLElement, o: Record<string, string | number>) => void;
    };
  };
}

function GoogleButton({ onSignedIn }: { onSignedIn: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    const render = () => {
      const google = (window as unknown as { google?: GoogleId }).google;
      if (!google || !ref.current) return;
      google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try {
            await api("/api/auth/google", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ credential, anonId: anonId() }),
            });
            onSignedIn();
          } catch (e) {
            setError((e as Error).message);
          }
        },
      });
      const dark = document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
      google.accounts.id.renderButton(ref.current, { theme: dark ? "filled_black" : "outline", size: "large", shape: "pill", text: "signin_with", width: 260 });
    };
    if ((window as unknown as { google?: GoogleId }).google) return render();
    let script = document.querySelector<HTMLScriptElement>("script[data-gsi]");
    if (!script) {
      script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.dataset.gsi = "1";
      document.head.appendChild(script);
    }
    script.addEventListener("load", render);
    return () => script?.removeEventListener("load", render);
  }, [clientId, onSignedIn]);

  if (!clientId) return <p className="text-sm text-(--bad-text)">NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set, so the sign-in button can&apos;t load.</p>;
  return (
    <div className="flex flex-col items-center gap-2">
      <div ref={ref} className="min-h-11" />
      {error && <p className="text-sm text-(--bad-text)">{error}</p>}
    </div>
  );
}

function Gate({ auth, onSignedIn, onSignOut }: { auth: Auth; onSignedIn: () => void; onSignOut: () => void }) {
  if (auth.state === "loading")
    return (
      <div className="grid gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="dash-skeleton h-28" />
        ))}
      </div>
    );
  return (
    <div className="mx-auto mt-10 max-w-md">
      <div className="dash-card p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-(--d-accent-wash) text-(--d-accent)">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            {Icon.overview}
          </svg>
        </div>
        {auth.state === "signed-out" && (
          <>
            <h2 className="mt-4 text-lg font-semibold">Sign in to see analytics</h2>
            <p className="mt-1.5 text-sm text-(--d-sub)">Player numbers are for admins only. Sign in with an admin Google account.</p>
            <div className="mt-6 flex justify-center">
              <GoogleButton onSignedIn={onSignedIn} />
            </div>
          </>
        )}
        {auth.state === "forbidden" && (
          <>
            <h2 className="mt-4 text-lg font-semibold">This account isn&apos;t an admin</h2>
            <p className="mt-1.5 text-sm text-(--d-sub)">
              {auth.email ? `${auth.email} is signed in, ` : "You are signed in, "}but it is not in the server&apos;s ADMIN_EMAILS list.
            </p>
            <button type="button" onClick={onSignOut} className="mt-6 rounded-lg px-4 py-2 text-sm font-medium ring-1 ring-(--d-line) hover:bg-(--d-hover)">
              Sign out
            </button>
          </>
        )}
        {auth.state === "offline" && (
          <>
            <h2 className="mt-4 text-lg font-semibold">Analytics server unavailable</h2>
            <p className="mt-1.5 text-sm text-(--d-sub)">{auth.message}.</p>
            <button type="button" onClick={onSignedIn} className="mt-6 rounded-lg px-4 py-2 text-sm font-medium ring-1 ring-(--d-line) hover:bg-(--d-hover)">
              Try again
            </button>
          </>
        )}
        <p className="mt-6 text-xs text-(--d-faint)">
          Testing tools work without signing in.{" "}
          <a href="#tools" className="font-medium text-(--d-accent) hover:underline">
            Open them
          </a>
        </p>
      </div>
    </div>
  );
}
