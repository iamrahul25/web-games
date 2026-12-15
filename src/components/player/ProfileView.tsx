"use client";

/** The profile pages: the player's own (/profile) and other players' (/player/<id>). Look: profile.css, on top of home.css. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { TOP_GAMES } from "@/components/home/catalog";
import { Chevron, Dice, FLAME, Icon, Scene, Solid } from "@/components/home/parts";
import { ordinal, OWN_COLOR, StreakDots, TrophyArt, WeekCard } from "@/components/home/ScoreCards";
import { randomPath } from "@/components/home/Shell";
import { playPath } from "@/games/links";
import { checkAccount, fetchBoard, fetchPlayer, signOut, type PlayerPage, type PlayerRank } from "@/lib/player/account";
import { recentActivity } from "@/lib/player/activity";
import { BADGES } from "@/lib/player/badges";
import { colorFor, fmt } from "@/lib/player/board";
import { useAccount, useStats } from "@/lib/player/hooks";
import { addDays, levelPoints, localDay, playerLevel, statsOf, type GameStat, type Profile, type Stats } from "@/lib/player/profile";
import { readResume } from "@/lib/resume";
import { ART, BADGE_ART, SEAL } from "./badge-art";
import GoogleSignIn from "./GoogleSignIn";
import "./profile.css";

const many = (n: number, one: string, more = `${one}s`) => `${fmt(n)} ${n === 1 ? one : more}`;

function playTime(ms: number) {
  const m = Math.round(ms / 60_000);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const TITLES = ["Newcomer", "Puzzler", "Thinker", "Solver", "Strategist", "Mastermind", "Legend"];
const titleFor = (level: number) => TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 4))];
const initialOf = (name: string) => name.trim()[0]?.toUpperCase() ?? "P";

/** Right under the name while signed out, also when the server can't be reached, so signing in is never hard to find. */
function SignInCard({ reachable }: { reachable: boolean }) {
  const [checking, setChecking] = useState(false);
  const retry = async () => {
    setChecking(true);
    await checkAccount();
    setChecking(false);
  };
  return (
    <section className="gs o1" id="sign-in" aria-labelledby="pf-gs">
      <span className="gs-g" aria-hidden>
        <svg viewBox="0 0 48 48">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.2 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.6z" />
          <path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-7.9-6.2a24 24 0 0 0 0 21.6l7.9-6.2z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z" />
        </svg>
      </span>
      <div className="gs-t">
        <h2 id="pf-gs">Sign in with Google</h2>
        <p role="status">
          {reachable ? "Keep your progress on every device and join the leaderboard. It's free." : "Sign-in can't be reached right now. Your progress is safe on this device."}
        </p>
      </div>
      {reachable ? (
        <GoogleSignIn width={250} />
      ) : (
        <button type="button" className="gs-b" disabled={checking} onClick={retry}>
          {checking ? "Checking…" : "Try again"}
        </button>
      )}
    </section>
  );
}

/** The signed-in player's own profile (or this browser's, when signed out). */
export default function ProfileView() {
  const { profile, stats } = useStats();
  const account = useAccount();
  const signedIn = account.status === "signed-in";
  const syncedAt = signedIn ? account.syncedAt : 0;
  const [me, setMe] = useState<{ id: string; rank: number } | null>(null);

  // The all-time board also tells which public page is this player's, for Share.
  useEffect(() => {
    if (!signedIn || !syncedAt) return;
    let live = true;
    fetchBoard("all")
      .then((b) => live && setMe(b.you && { id: b.you.id, rank: b.you.rank }))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [signedIn, syncedAt]);

  if (!profile || !stats) return <ProfileSkeleton />;
  const user = signedIn ? account.user : null;
  const name = user ? user.name.trim() || "Player" : "Guest player";

  return (
    <div className="pf">
      <div className="pf-a">
        <Header
          stats={stats}
          since={profile.since}
          name={name}
          face={user ? { initial: initialOf(name), color: OWN_COLOR } : { initial: <GuestFace />, color: "#5b3cc4" }}
          rank={signedIn ? me?.rank : undefined}
          meta={<AccountStatus />}
          own
        >
          {signedIn && (
            <div className="ph-act">
              {me && <ShareButton path={`/player/${me.id}`} name={name} />}
              <button type="button" className="b2" onClick={signOut}>
                <Icon>
                  <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9" />
                </Icon>
                Sign out
              </button>
            </div>
          )}
        </Header>
        {(account.status === "signed-out" || account.status === "unavailable") && <SignInCard reachable={account.status === "signed-out"} />}
        <StatTiles stats={stats} own />
        <StreakCalendar days={profile.days} stats={stats} own />
        <BadgeShelf profile={profile} stats={stats} />
        <GameShelf games={stats.games} own />
      </div>
      <div className="pf-b">
        <TodayCard stats={stats} />
        {account.status === "signed-out" ? <GuestRankCard points={stats.points} /> : <WeekCard className="o5" />}
        <ActivityList profile={profile} own />
      </div>
    </div>
  );
}

/** Another player's profile, opened from the leaderboard (or from the developer dashboard, with admin details). */
export function PlayerProfileView({ id }: { id: string }) {
  const account = useAccount();
  const [state, setState] = useState<{ key: string; data?: PlayerPage; error?: string; missing?: boolean } | null>(null);
  // Signing in or out changes what the server shows (your own profile, admin details), so it loads again.
  const key = `${id}:${account.status}`;

  useEffect(() => {
    if (account.status === "loading") return;
    let live = true;
    fetchPlayer(id)
      .then((data) => live && setState({ key, data }))
      .catch((e) => live && setState({ key, error: (e as Error).message || "Couldn't load this profile.", missing: (e as { status?: number }).status === 404 }));
    return () => {
      live = false;
    };
  }, [id, key, account.status]);

  const data = state?.key === key ? state.data : undefined;
  const profile = useMemo(() => (data ? ({ ...data.profile, owner: null } as Profile) : null), [data]);
  const stats = useMemo(() => (profile ? statsOf(profile) : null), [profile]);

  if (state?.key === key && state.error) return <PlayerMissing missing={!!state.missing} error={state.error} />;
  if (!data || !profile || !stats) return <ProfileSkeleton />;

  const { player, ranks } = data;
  const name = player.admin?.name || player.name;
  return (
    <div className="pf">
      <div className="pf-a">
        {player.admin && <AdminBar id={player.id} admin={player.admin} />}
        <Header stats={stats} since={profile.since} name={name} face={{ initial: initialOf(name), color: player.you ? OWN_COLOR : colorFor(player.name) }} rank={ranks.all?.rank} own={false}>
          <div className="ph-act">
            {player.you && (
              <Link href="/profile" className="b2 y">
                Open your profile
              </Link>
            )}
            <ShareButton path={`/player/${player.id}`} name={player.name} />
          </div>
        </Header>
        <StatTiles stats={stats} own={false} />
        <StreakCalendar days={profile.days} stats={stats} own={false} />
        <BadgeShelf profile={profile} stats={stats} />
        <GameShelf games={stats.games} own={false} />
      </div>
      <div className="pf-b">
        <PlayerRankCard week={ranks.week} all={ranks.all} />
        <ActivityList profile={profile} own={false} />
      </div>
    </div>
  );
}

function PlayerMissing({ missing, error }: { missing: boolean; error: string }) {
  return (
    <div className="pf-gone">
      <h1>{missing ? "Player not found" : "Profile unavailable"}</h1>
      <p>{missing ? "This player's profile doesn't exist or isn't public." : error}</p>
      <Link href="/leaderboard" className="btn">
        Back to the leaderboard
      </Link>
    </div>
  );
}

const when = (t: string | null) => (t ? new Date(t).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }) : "–");

/** What only admins see: who the player really is, with a way back to their analytics. */
function AdminBar({ id, admin }: { id: string; admin: NonNullable<PlayerPage["player"]["admin"]> }) {
  const anonId = admin.anonIds.at(-1);
  return (
    <section className="box adm" aria-label="Admin details">
      <span className="chip">Admin view</span>
      <span>
        Email <b>{admin.email || "–"}</b>
      </span>
      <span>
        Joined <b>{when(admin.createdAt)}</b>
      </span>
      <span>
        Last sign-in <b>{when(admin.lastLoginAt)}</b>
      </span>
      <span>
        Last synced <b>{when(admin.syncedAt)}</b>
      </span>
      {admin.hidden && <b className="adm-hid">Hidden from leaderboards</b>}
      <code>{id}</code>
      {anonId && <Link href={`/developer#players/${anonId}`}>Open in developer</Link>}
    </section>
  );
}

export function ProfileSkeleton() {
  return (
    <div className="pf" aria-busy>
      <div className="pf-a">
        <div className="sk o1" style={{ height: 128 }} />
        <div className="sk o3" style={{ height: 160 }} />
        <div className="sk o4" style={{ height: 240 }} />
      </div>
      <div className="pf-b">
        <div className="sk o2" style={{ height: 240 }} />
        <div className="sk o5" style={{ height: 260 }} />
      </div>
    </div>
  );
}

/** A guest's picture: a smiling player in a headset, until there is a name to take a letter from. */
const GuestFace = () => (
  <svg viewBox="0 0 64 64">
    <path d="M8 66c1-14 11-20 24-20s23 6 24 20z" fill="#a78bfa" />
    <circle cx="32" cy="29" r="14" fill="#fff" />
    <path d="M16.5 30v-2a15.5 15.5 0 0 1 31 0v2" fill="none" stroke="#ffcf33" strokeWidth="3.5" strokeLinecap="round" />
    <rect x="13" y="26" width="7" height="12" rx="3.5" fill="#ffcf33" />
    <rect x="44" y="26" width="7" height="12" rx="3.5" fill="#ffcf33" />
    <circle cx="27" cy="28" r="1.9" fill="#2b1a6b" />
    <circle cx="37" cy="28" r="1.9" fill="#2b1a6b" />
    <path d="M27 33.5c2.5 3.2 7.5 3.2 10 0" fill="none" stroke="#2b1a6b" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

function Header({
  stats,
  since,
  name,
  face,
  rank,
  meta,
  own,
  children,
}: {
  stats: Stats;
  since: number;
  name: string;
  face: { initial: React.ReactNode; color: string };
  /** All-time leaderboard place. */
  rank?: number;
  meta?: React.ReactNode;
  own: boolean;
  children?: React.ReactNode;
}) {
  const lvl = playerLevel(stats.points);
  const pct = Math.round((lvl.into / lvl.span) * 100);
  const left = lvl.span - lvl.into;
  return (
    <section className="box ph o1" aria-labelledby="pf-name">
      <div className="av">
        <svg className="arc" viewBox="0 0 112 112" aria-hidden>
          <circle className="rbg" cx="56" cy="56" r="50" fill="none" strokeWidth="8" />
          {pct > 0 && <circle cx="56" cy="56" r="50" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" pathLength="100" strokeDasharray={`${pct} 101`} />}
        </svg>
        <span className="face" style={{ background: face.color }} aria-hidden>
          {face.initial}
        </span>
        <span className="lvb" role="img" aria-label={`Player level ${lvl.level}`}>
          {lvl.level}
        </span>
      </div>
      <div className="ph-t">
        <span className="chip">
          <Solid d={ART.star} />
          {titleFor(lvl.level)}
        </span>
        <h1 id="pf-name">{name}</h1>
        <div className="meta">
          {since > 0 && (
            <span>
              <Icon>
                <rect x="3" y="5" width="18" height="16" rx="3" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </Icon>
              Playing since {new Date(since).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </span>
          )}
          {rank !== undefined && (
            <span>
              <Solid d={ART.trophy} />#{fmt(rank)} all time
            </span>
          )}
          {meta}
        </div>
        <div className="xp">
          <div className="xp-r">
            <span>Level {lvl.level}</span>
            <span>
              {fmt(lvl.into)} / {fmt(lvl.span)} XP
            </span>
          </div>
          <div className="bar" role="progressbar" aria-label={`XP to level ${lvl.level + 1}`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <i style={{ width: `${pct}%` }} />
          </div>
          {own && (
            <span className="sec-s">
              {fmt(left)} XP to Level {lvl.level + 1}. About {many(Math.ceil(left / levelPoints(3)), "level")}.
            </span>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

/** Signed in (and whether the last sync worked), or saved on this device only. */
function AccountStatus() {
  const account = useAccount();
  if (account.status === "loading") return null;
  if (account.status === "signed-in") {
    return (
      <span role="status">
        <Icon>
          {account.error ? <path d="M12 8v5M12 16.5v.01M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z" /> : <path d="M20 6L9 17l-5-5" />}
        </Icon>
        {account.error ?? (account.syncing ? "Signed in, syncing…" : "Signed in")}
      </span>
    );
  }
  return (
    <span>
      <Icon>
        <path d="M4 6h16v10H4zM2 19h20" />
      </Icon>
      Saved on this device
    </span>
  );
}

/** Phones get their own share sheet; elsewhere the link is copied. */
function ShareButton({ path, name }: { path: string; name: string }) {
  const [label, setLabel] = useState("Share");
  const share = async () => {
    const url = `${location.origin}${path}`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ title: `${name} on Oolo`, url });
      await navigator.clipboard.writeText(url);
      setLabel("Link copied");
    } catch (e) {
      if ((e as Error).name === "AbortError") return; // the share sheet was closed
      setLabel("Couldn't copy");
    }
    setTimeout(() => setLabel("Share"), 2500);
  };
  return (
    <button type="button" className="b2" onClick={share}>
      <Icon>
        <path d="M12 15V3M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
      </Icon>
      <span role="status">{label}</span>
    </button>
  );
}

function StatTiles({ stats, own }: { stats: Stats; own: boolean }) {
  const tiles = [
    ["md1", ART.grid, fmt(stats.clears), "Levels cleared", `across ${many(stats.gamesPlayed, "game")}`],
    ["md5", ART.star, fmt(stats.stars), "Stars", many(stats.threeStars, "perfect level")],
    ["md3", ART.spark, fmt(stats.gamesPlayed), "Games played", `of ${stats.gamesTotal} games`],
    ["md4", ART.clock, playTime(stats.playMs), "Play time", "active play"],
    ["md2", FLAME, fmt(stats.bestStreak), "Best streak", stats.bestStreak === 1 ? "day" : "days in a row"],
    ["md6", ART.bolt, fmt(stats.points), "Points", own ? "your XP" : "XP"],
  ];
  return (
    <section className="st o3" aria-label={own ? "Your stats" : "Stats"}>
      {tiles.map(([color, path, value, label, sub]) => (
        <div key={label} className={`sti ${color}`}>
          <span className="si">
            <Filled d={path} />
          </span>
          <b>{value}</b>
          <span>{label}</span>
          <small>{sub}</small>
        </div>
      ))}
    </section>
  );
}

const Filled = ({ d }: { d: string }) => (
  <svg className="ic" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden>
    <path d={d} />
  </svg>
);

/** Small phones show the last 14 of these (profile.css), so nothing scrolls sideways. */
const WEEKS = 26;
const dateOf = (day: string) => new Date(`${day}T12:00:00`);
const shortDay = (day: string) => dateOf(day).toLocaleDateString("en-US", { month: "short", day: "numeric" });

function StreakCalendar({ days, stats, own }: { days: Record<string, number>; stats: Stats; own: boolean }) {
  const today = localDay();
  const monday = addDays(today, -((dateOf(today).getDay() + 6) % 7));
  const start = addDays(monday, -(WEEKS - 1) * 7);
  const cells = Array.from({ length: WEEKS * 7 }, (_, i) => {
    const day = addDays(start, i);
    return { day, n: day > today ? 0 : (days[day] ?? 0) };
  });
  const active = cells.filter((c) => c.n > 0).length;
  // The month's name sits over the first week that starts in it.
  const monthOf = (week: number) => dateOf(cells[week * 7].day).toLocaleDateString("en-US", { month: "short" });
  const months = Array.from({ length: WEEKS }, (_, w) => (w && monthOf(w) !== monthOf(w - 1) ? monthOf(w) : ""));
  const shade = (n: number) => (n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : 4);

  let line = own ? "Clear a level today to start a streak." : "No streak right now.";
  if (stats.playedToday) line = own ? "Today is done. Come back tomorrow to keep it going." : "Current streak. Played today.";
  else if (stats.streak) line = own ? "Your current streak. Clear one level a day to keep it going." : "Current streak. Last played yesterday.";

  return (
    <section className="box o4" aria-labelledby="pf-sk">
      <div className="box-h">
        <h2 id="pf-sk">Play streak</h2>
        <span className="sec-s">
          {many(active, "active day")} in the last {WEEKS} weeks
        </span>
      </div>
      <div className="sk-b">
        <div className="sk-s">
          <div className="sk-n">
            <span className="sk-f">
              <Solid d={FLAME} />
            </span>
            <p>
              <b>{stats.streak}</b> {stats.streak === 1 ? "day" : "days"}
              <small>Current streak</small>
            </p>
          </div>
          <p className="sk-l">{line}</p>
          <dl>
            <div>
              <dt>Best streak</dt>
              <dd>{many(stats.bestStreak, "day")}</dd>
            </div>
            <div>
              <dt>Active days</dt>
              <dd>{active}</dd>
            </div>
          </dl>
        </div>
        <div className="hm-w">
          <div className="hm-m" aria-hidden>
            {months.map((m, w) => (
              <span key={w}>{m}</span>
            ))}
          </div>
          <div className="hm-d" aria-hidden>
            {["Mon", "", "Wed", "", "Fri", "", "Sun"].map((d, k) => (
              <span key={k}>{d}</span>
            ))}
          </div>
          <div className="hm" role="img" aria-label={`Streak calendar: ${many(active, "active day")} in the last ${WEEKS} weeks, current streak ${many(stats.streak, "day")}`}>
            {cells.map(({ day, n }) => (
              <span
                key={day}
                className={`hc ${day > today ? "fut" : n ? `l${shade(n)}` : day === today ? "now" : ""}`}
                title={day > today ? undefined : `${shortDay(day)}: ${n ? `${many(n, "level")} finished` : day === today ? "not played yet" : "no play"}`}
              />
            ))}
          </div>
          <div className="hm-f">
            <span>Levels finished each day</span>
            <span className="lg" aria-hidden>
              Less
              {["", "l1", "l2", "l3", "l4"].map((l) => (
                <i key={l} className={`hc ${l}`} />
              ))}
              More
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Seal({ id, locked }: { id: string; locked?: boolean }) {
  return (
    <span className="seal">
      <svg viewBox="0 0 64 64" aria-hidden>
        <path className="sb" d={SEAL} />
        <circle className="sr2" cx="32" cy="32" r="21" />
        <g className="gl" transform="translate(21 21) scale(.92)">
          <path d={BADGE_ART[id]?.[1] ?? ART.star} fill="currentColor" fillRule="evenodd" />
        </g>
      </svg>
      {locked && (
        <span className="lk">
          <Icon width={2.4}>
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </Icon>
        </span>
      )}
    </span>
  );
}

/** A row of buttons where one is on. */
function Tabs<T extends string>({ label, tabs, value, onPick }: { label: string; tabs: [T, string][]; value: T; onPick: (id: T) => void }) {
  return (
    <div className="seg sp" role="group" aria-label={label}>
      {tabs.map(([id, text]) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onPick(id)}>
          {text}
        </button>
      ))}
    </div>
  );
}

function ShowAll({ count, first, phoneFirst, what, onClick }: { count: number; first: number; phoneFirst: number; what: string; onClick: () => void }) {
  if (count <= phoneFirst) return null;
  return (
    <div className="btn-row">
      <button type="button" className={`more ${count > first ? "" : "phone-only"}`} onClick={onClick}>
        Show all {count} {what}
        <Icon width={2.2}>
          <path d="M6 9l6 6 6-6" />
        </Icon>
      </button>
    </div>
  );
}

function BadgeShelf({ profile, stats }: { profile: Profile; stats: Stats }) {
  const [tab, setTab] = useState<"all" | "earned" | "locked">("all");
  const [all, setAll] = useState(false);
  const badges = useMemo(
    () =>
      BADGES.map((b) => {
        const [have, need] = b.progress(stats);
        return { ...b, have: Math.min(have, need), need, at: profile.badges[b.id] ?? 0, color: BADGE_ART[b.id]?.[0] ?? "md1" };
      }),
    [profile.badges, stats],
  );
  const earned = badges.filter((b) => b.at).sort((a, b) => b.at - a.at);
  const locked = badges.filter((b) => !b.at).sort((a, b) => b.have / b.need - a.have / a.need);
  const list = tab === "earned" ? earned : tab === "locked" ? locked : [...earned, ...locked];

  return (
    <section className="box o6" id="badges" aria-labelledby="pf-bd">
      <div className="box-h">
        <h2 id="pf-bd">Badges</h2>
        <span className="sec-s">
          {earned.length} of {badges.length} earned
        </span>
        <Tabs
          label="Show badges"
          value={tab}
          tabs={[
            ["all", `All ${badges.length}`],
            ["earned", `Earned ${earned.length}`],
            ["locked", `Locked ${locked.length}`],
          ]}
          onPick={(t) => {
            setTab(t);
            setAll(false);
          }}
        />
      </div>
      {tab !== "earned" && locked.length > 0 && (
        <>
          <h3 className="k">Next up</h3>
          <div className="nu">
            {locked.slice(0, 3).map((b) => (
              <div key={b.id} className={`nu-i ${b.color}`}>
                <Seal id={b.id} />
                <span className="nu-t">
                  <b>{b.name}</b>
                  <small>{b.desc}</small>
                  <span className="bar">
                    <i style={{ width: `${(b.have / b.need) * 100}%` }} />
                  </span>
                  <small>
                    {fmt(b.have)} / {fmt(b.need)}
                  </small>
                </span>
              </div>
            ))}
          </div>
        </>
      )}
      <div className={`bg ${all ? "" : "clip"}`}>
        {list.map((b) => (
          <div key={b.id} className={`bm ${b.color} ${b.at ? "" : "lock"}`} title={b.at ? `Earned ${new Date(b.at).toLocaleDateString()}` : undefined}>
            <Seal id={b.id} locked={!b.at} />
            <b>{b.name}</b>
            <small>{b.desc}</small>
            {b.at ? (
              <span className="ok">
                <Icon width={3}>
                  <path d="M5 12l5 5 9-10" />
                </Icon>
                Earned
              </span>
            ) : (
              <span className="pg">
                {fmt(b.have)} / {fmt(b.need)}
              </span>
            )}
          </div>
        ))}
      </div>
      {!list.length && <p className="empty">{tab === "earned" ? "No badges yet. Clear a first level to earn one." : "Every badge is earned."}</p>}
      {!all && <ShowAll count={list.length} first={12} phoneFirst={6} what="badges" onClick={() => setAll(true)} />}
    </section>
  );
}

const isDone = (g: GameStat) => g.total > 0 && g.cleared >= g.total;

function GameShelf({ games, own }: { games: GameStat[]; own: boolean }) {
  const [picked, setPicked] = useState<"prog" | "done" | null>(null);
  const [all, setAll] = useState(false);
  const done = games.filter(isDone);
  const prog = games.filter((g) => !isDone(g));
  const tab = picked ?? (prog.length || !done.length ? "prog" : "done");
  const list = tab === "done" ? done : prog;

  return (
    <section className="box o7" id="played" aria-labelledby="pf-yg">
      <div className="box-h">
        <h2 id="pf-yg">{own ? "Your games" : "Games played"}</h2>
        {games.length > 0 && (
          <Tabs
            label="Show games"
            value={tab}
            tabs={[
              ["prog", `In progress ${prog.length}`],
              ["done", `Completed ${done.length}`],
            ]}
            onPick={(t) => {
              setPicked(t);
              setAll(false);
            }}
          />
        )}
      </div>
      <div className={`yg ${all ? "" : "clip"}`}>
        {(all ? list : list.slice(0, 6)).map((g) => (
          <GameRow key={g.slug} g={g} own={own} />
        ))}
      </div>
      {!list.length && (
        <p className="empty">
          {tab === "done" ? "No finished games yet. Clear every level of a game to see it here." : games.length ? "Nothing in progress." : own ? "No games yet. Clear a level and it shows up here." : "No games played yet."}
        </p>
      )}
      {!all && <ShowAll count={list.length} first={6} phoneFirst={4} what="games" onClick={() => setAll(true)} />}
    </section>
  );
}

function GameRow({ g, own }: { g: GameStat; own: boolean }) {
  const done = isDone(g);
  const label = own && done ? "Replay" : "Play";
  return (
    <div className="yg-i">
      <span className="tile">
        <Scene slug={g.slug} />
      </span>
      <span className="yg-t">
        <span className="yg-n">{g.title}</span>
        <span className="yg-m">
          {g.total ? (
            <>
              <span>{done ? `All ${g.total} levels cleared` : `${g.cleared} of ${g.total} levels`}</span>
              <span>
                <Solid d={ART.star} />
                {many(g.stars, "star")}
              </span>
            </>
          ) : (
            <span>Best score {fmt(g.best)}</span>
          )}
        </span>
        {g.total > 0 && (
          <span className="bar">
            <i className={done ? "done" : ""} style={{ width: `${(g.cleared / g.total) * 100}%` }} />
          </span>
        )}
      </span>
      <Link className={`b2 ${done ? "" : "y"}`} href={playPath(g.slug)} aria-label={`${label} ${g.title}${own && g.total && !done ? `, level ${g.next}` : ""}`}>
        {label}
      </Link>
    </div>
  );
}

/** Own profile: the streak for today, and one tap back into the last game. */
function TodayCard({ stats }: { stats: Stats }) {
  const router = useRouter();
  const { streak, playedToday } = stats;
  let title = "Start a streak today";
  let text = "Clear one level today, then one every day.";
  if (playedToday) {
    title = streak === 1 ? "You started a streak" : `${streak} days in a row`;
    text = `Today is done. Come back tomorrow to make it ${streak + 1}.`;
  } else if (streak) {
    title = `Keep your ${streak}-day streak going`;
    text = `Clear one level today to make it ${streak + 1} days in a row.`;
  }
  const last = stats.games.find((g) => !isDone(g));
  const next = last ?? TOP_GAMES[0].game;
  const resume = last?.total ? readResume(last.slug, last.total) : null;
  const line = resume ? `Level ${resume.level} of ${resume.total}` : last?.best ? `Best score ${fmt(last.best)}` : "A good one to start with";

  return (
    <section className="box td o2" aria-labelledby="pf-td">
      <div className="k">Today</div>
      <h2 id="pf-td">{title}</h2>
      <p>{text}</p>
      <StreakDots />
      <Link className="nx" href={playPath(next.slug)} aria-label={`${last ? "Continue" : "Play"} ${next.title}. ${line}`}>
        <span className="tile">
          <Scene slug={next.slug} />
        </span>
        <span className="nx-t">
          <span className="k">{last ? "Continue" : "Play"}</span>
          <span className="nx-n">{next.title}</span>
          <span className="nx-m">{line}</span>
        </span>
        <span className="go" aria-hidden>
          <Solid d="M7 4v16l13-8z" />
        </span>
      </Link>
      <button type="button" className="b2" onClick={() => router.push(randomPath())}>
        <Dice />
        Or play a random game
      </button>
    </section>
  );
}

/** Signed out: the points are there, the place on the board is not. */
function GuestRankCard({ points }: { points: number }) {
  return (
    <article className="lbc o5">
      <TrophyArt />
      <div className="lbc-k">LEADERBOARD · THIS WEEK</div>
      <h2>See where you rank</h2>
      <p>You have {many(points, "point")}. Sign in to join the weekly leaderboard and see how you compare.</p>
      <div className="lbc-row">
        {/* Google's own button is in the card at the top of the page. */}
        <a className="lbc-go" href="#sign-in">
          Sign in
        </a>
        <Link className="b2" href="/leaderboard">
          Open leaderboard
        </Link>
      </div>
    </article>
  );
}

function PlayerRankCard({ week, all }: { week: PlayerRank | null; all: PlayerRank | null }) {
  return (
    <article className="lbc o5">
      <TrophyArt />
      <div className="lbc-k">LEADERBOARD</div>
      <h2>{week ? `${ordinal(week.rank)} this week` : all ? `${ordinal(all.rank)} all time` : "Not ranked yet"}</h2>
      <p>{week ? "Scores start again every Monday." : "No points this week yet. Scores start again every Monday."}</p>
      <dl className="lbc-2">
        {(
          [
            ["This week", week],
            ["All time", all],
          ] as const
        ).map(([label, r]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{r ? `#${fmt(r.rank)}` : "–"}</dd>
            <dd>{r ? `${fmt(r.value)} pts` : "No points"}</dd>
          </div>
        ))}
      </dl>
      <Link className="lbc-go" href="/leaderboard">
        Open leaderboard
        <Chevron className="ic-s" />
      </Link>
    </article>
  );
}

/** How long ago, to the minute for the player themselves; other people only see the day. */
function ago(at: number, now: number, own: boolean) {
  const day = localDay(at);
  const today = localDay(now);
  if (day >= today) {
    const min = Math.max(0, Math.floor((now - at) / 60_000));
    if (!own) return "Today";
    return min < 1 ? "Just now" : min < 60 ? `${many(min, "minute")} ago` : `${many(Math.floor(min / 60), "hour")} ago`;
  }
  if (day === addDays(today, -1)) return "Yesterday";
  if (day > addDays(today, -7)) return dateOf(day).toLocaleDateString("en-US", { weekday: "long" });
  return shortDay(day);
}

/** The time in whole minutes, so the list re-reads it without a timer of its own per line. */
const everyMinute = (fn: () => void) => {
  const t = setInterval(fn, 60_000);
  return () => clearInterval(t);
};
const minute = () => Math.floor(Date.now() / 60_000);

function ActivityList({ profile, own }: { profile: Profile; own: boolean }) {
  const now = (useSyncExternalStore(everyMinute, minute, minute) + 1) * 60_000 - 1;
  const list = useMemo(() => recentActivity(profile), [profile]);
  return (
    <section className="box o8" aria-labelledby="pf-act">
      <div className="box-h">
        <h2 id="pf-act">Recent activity</h2>
      </div>
      {list.length ? (
        <ul className="acts">
          {list.map((a) => (
            <li key={a.key}>
              {a.slug ? (
                <span className="btile">
                  <Scene slug={a.slug} />
                </span>
              ) : (
                <span className={`btile bdg ${BADGE_ART[a.badge!]?.[0] ?? ""}`}>
                  <Filled d={BADGE_ART[a.badge!]?.[1] ?? ART.star} />
                </span>
              )}
              <span className="a-t">
                {a.text}
                <small>
                  {a.detail && `${a.detail} · `}
                  {ago(a.at, now, own)}
                </small>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty">Cleared levels and new badges show up here.</p>
      )}
    </section>
  );
}
