"use client";

// The /feedback page: a form to send a suggestion, bug or other message, the player's own messages, and the ones the
// developer approved, with replies. Guests send anonymously; signed-in players send under their leaderboard name.
import Link from "next/link";
import { type CSSProperties, type FormEvent, useCallback, useEffect, useState } from "react";
import { gamePath } from "@/games/links";
import { LIVE_GAMES } from "@/games/registry";
import { DAILY_LIMIT, FEEDBACK_KINDS, type FeedbackItem, type FeedbackKind, fetchFeedback, kindMeta, MESSAGE_MAX, MESSAGE_MIN, sendFeedback } from "@/lib/feedback";
import { useAccount } from "@/lib/player/hooks";
import GoogleSignIn, { canSignIn } from "@/components/player/GoogleSignIn";
import "./feedback.css";

const GAME_TITLES = new Map(LIVE_GAMES.map((g) => [g.slug, g.title]));
const GAME_OPTIONS = [...LIVE_GAMES].sort((a, b) => a.title.localeCompare(b.title));

type Filter = FeedbackKind | "all";
interface Board {
  items: FeedbackItem[];
  more: boolean;
  error?: string;
  loadingMore?: boolean;
}

export default function FeedbackView() {
  const account = useAccount();
  const signedIn = account.status === "signed-in";
  const player = account.status === "loading" ? null : signedIn ? account.user.id : "";

  const [filter, setFilter] = useState<Filter>("all");
  const [board, setBoard] = useState<Board | null>(null);
  const [mine, setMine] = useState<FeedbackItem[]>([]);
  // A message just sent shows at the top of "Your messages" even for a guest, until the page is left.
  const [sentHere, setSentHere] = useState<FeedbackItem[]>([]);
  const [stamp, setStamp] = useState(0);

  useEffect(() => {
    if (player === null) return;
    let live = true;
    fetchFeedback(filter)
      .then((page) => {
        if (!live) return;
        setBoard({ items: page.items, more: page.more });
        setMine(page.mine);
      })
      .catch((e: Error) => live && setBoard({ items: [], more: false, error: e.message || "Couldn't load messages." }));
    return () => {
      live = false;
    };
  }, [filter, player, stamp]);

  const loadMore = async () => {
    if (!board?.items.length) return;
    setBoard({ ...board, loadingMore: true });
    try {
      const page = await fetchFeedback(filter, board.items.at(-1)!.id);
      setBoard((b) => b && { items: [...b.items, ...page.items], more: page.more });
    } catch (e) {
      setBoard((b) => b && { ...b, loadingMore: false, error: (e as Error).message });
    }
  };

  const onSent = useCallback((item: FeedbackItem) => {
    setSentHere((s) => [item, ...s]);
    setStamp((s) => s + 1);
  }, []);

  // Signed-in players get their own list from the server; a guest only sees what they sent from this page.
  const own = signedIn ? mine : sentHere;

  return (
    <main className="pl-page mx-auto w-full max-w-[880px] px-4 pt-6 pb-24 sm:px-8 sm:pt-8">
      <section className="pl-lb-hero">
        <div className="pl-hero-glow" aria-hidden />
        <div className="relative">
          <p className="pl-hero-kicker">Talk to us</p>
          <h1 className="text-[clamp(25px,8vw,30px)] leading-tight font-extrabold sm:text-[40px]">Feedback &amp; suggestions</h1>
          <p className="pl-hero-sub mt-1 max-w-[480px] text-[15px]">Found a bug, have an idea, or want a new game? Tell us. We read every message and reply to the ones we share here.</p>
        </div>
        <svg className="pl-lb-cup" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-4.4 3.5A1 1 0 0 1 3 20.7V5a2 2 0 0 1 1-2zm3 5v2h10V8H7zm0 4v2h7v-2H7z" />
        </svg>
      </section>

      <FeedbackForm onSent={onSent} />

      {own.length > 0 && (
        <section aria-labelledby="fb-mine" className="mt-10">
          <h2 id="fb-mine" className="text-[20px] font-extrabold">
            Your messages
          </h2>
          <p className="pl-muted mt-0.5 text-[13px]">Messages show for everyone once we&apos;ve read and approved them.</p>
          <ul className="mt-4 grid gap-3">
            {own.map((item) => (
              <li key={item.id}>
                <MessageCard item={item} own />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="fb-board" className="mt-12">
        <h2 id="fb-board" className="text-[20px] font-extrabold">
          From the community
        </h2>
        <p className="pl-muted mt-0.5 text-[13px]">Messages from players, and our replies.</p>
        <div role="group" aria-label="Show" className="pl-tabs mt-4 w-fit">
          <button type="button" aria-pressed={filter === "all"} onClick={() => setFilter("all")} className="pl-tab">
            All
          </button>
          {FEEDBACK_KINDS.map((k) => (
            <button key={k.id} type="button" aria-pressed={filter === k.id} onClick={() => setFilter(k.id)} className="pl-tab">
              {k.plural}
            </button>
          ))}
        </div>
        <BoardList board={board} filter={filter} onMore={loadMore} />
      </section>
    </main>
  );
}

function FeedbackForm({ onSent }: { onSent: (item: FeedbackItem) => void }) {
  const account = useAccount();
  const [kind, setKind] = useState<FeedbackKind>("suggestion");
  const [message, setMessage] = useState("");
  const [game, setGame] = useState("");
  const [state, setState] = useState<{ status: "idle" | "sending" | "sent" | "error"; error?: string; left?: number }>({ status: "idle" });
  const meta = kindMeta(kind);
  const length = message.trim().length;
  const tooShort = length < MESSAGE_MIN;

  // Arriving from a game's bug link (/feedback?kind=bug&game=trail) starts the form there.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const k = q.get("kind");
    const g = q.get("game");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL once on arrival
    if (FEEDBACK_KINDS.some((x) => x.id === k)) setKind(k as FeedbackKind);
    if (g && GAME_TITLES.has(g)) setGame(g);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (tooShort || state.status === "sending") return;
    setState({ status: "sending" });
    try {
      const { item, left } = await sendFeedback({ kind, message: message.trim(), ...(game && { game }) });
      setState({ status: "sent", left });
      setMessage("");
      onSent(item);
    } catch (err) {
      setState({ status: "error", error: (err as Error).message || "Couldn't send your message. Please try again." });
    }
  };

  if (state.status === "sent") {
    return (
      <section className="pl-card fb-sent mt-5 flex flex-col items-center p-8 text-center" role="status">
        <span className="fb-sent-icon" aria-hidden>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2 className="mt-3 text-[20px] font-extrabold">Thanks, we got it!</h2>
        <p className="pl-muted mt-1 max-w-md text-[14px]">
          We read every message. If we share it here, our reply will show with it{account.status === "signed-in" ? " under Your messages" : ""}.
        </p>
        <button type="button" className="pl-more mt-5" onClick={() => setState({ status: "idle" })}>
          Send another
        </button>
        {state.left === 0 && <p className="pl-muted mt-3 text-[13px]">That was today&apos;s last one. You can send more tomorrow.</p>}
      </section>
    );
  }

  return (
    <form onSubmit={submit} className="pl-card mt-5 p-5 sm:p-6" aria-labelledby="fb-form-title" noValidate>
      <h2 id="fb-form-title" className="text-[18px] font-extrabold">
        Send us a message
      </h2>

      <fieldset className="mt-4">
        <legend className="text-[14px] font-bold">What is it about?</legend>
        <div className="fb-kinds mt-2">
          {FEEDBACK_KINDS.map((k) => (
            <label key={k.id} className="fb-kind" style={{ "--fb-c": k.color } as CSSProperties}>
              <input type="radio" name="kind" value={k.id} checked={kind === k.id} onChange={() => setKind(k.id)} className="sr-only" />
              <KindIcon kind={k.id} />
              {k.label}
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor="fb-game" className="mt-5 block text-[14px] font-bold">
        Game <span className="pl-muted font-medium">(optional)</span>
      </label>
      <select id="fb-game" value={game} onChange={(e) => setGame(e.target.value)} className="fb-field mt-2 h-11 w-full px-3 sm:w-[320px]">
        <option value="">Not about one game</option>
        {GAME_OPTIONS.map((g) => (
          <option key={g.slug} value={g.slug}>
            {g.title}
          </option>
        ))}
      </select>

      <label htmlFor="fb-message" className="mt-5 block text-[14px] font-bold">
        Your message
      </label>
      <textarea
        id="fb-message"
        value={message}
        onChange={(e) => {
          setMessage(e.target.value);
          if (state.status === "error") setState({ status: "idle" });
        }}
        placeholder={meta.hint}
        maxLength={MESSAGE_MAX}
        rows={6}
        required
        aria-describedby="fb-count"
        className="fb-field mt-2 block w-full resize-y p-3 text-[15px] leading-relaxed"
      />
      <p id="fb-count" className="pl-muted mt-1.5 text-right text-[12.5px] tabular-nums">
        {length > 0 && tooShort ? `At least ${MESSAGE_MIN} characters · ` : ""}
        {message.length} / {MESSAGE_MAX}
      </p>

      {state.status === "error" && (
        <p role="alert" className="fb-error mt-3 rounded-xl px-3.5 py-2.5 text-[14px] font-semibold">
          {state.error}
        </p>
      )}

      <div className="fb-foot mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
        <Identity />
        <button type="submit" disabled={tooShort || state.status === "sending"} className="pl-btn fb-send sm:ml-auto">
          {state.status === "sending" ? "Sending…" : "Send"}
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
            <path d="M3.4 20.4l17.4-7.5a1 1 0 0 0 0-1.8L3.4 3.6a1 1 0 0 0-1.4 1.1L4 11l9 1-9 1-2 6.3a1 1 0 0 0 1.4 1.1z" />
          </svg>
        </button>
      </div>
      <p className="pl-muted mt-3 text-[12.5px]">Up to {DAILY_LIMIT} messages a day. Please don&apos;t include passwords or other private details.</p>
    </form>
  );
}

/** Who the message will be from: the signed-in player's name, or anonymous with a way to sign in. */
function Identity() {
  const account = useAccount();
  if (account.status === "signed-in") {
    return (
      <p className="text-[14px]">
        Sending as <strong>{shortName(account.user.name)}</strong>
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2 text-[14px] sm:flex-row sm:items-center sm:gap-3">
      <p>
        <strong>Sending anonymously.</strong>
        {canSignIn(account) && <span className="pl-muted"> Sign in to add your name:</span>}
      </p>
      {canSignIn(account) && <GoogleSignIn width={210} text="signin_with" />}
    </div>
  );
}

/** The name the server will put on it: "Rahul Kumar" → "Rahul K.", as on the leaderboards. */
function shortName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "Player";
  return parts.length > 1 ? `${parts[0].slice(0, 20)} ${parts.at(-1)![0].toUpperCase()}.` : parts[0].slice(0, 20);
}

function BoardList({ board, filter, onMore }: { board: Board | null; filter: Filter; onMore: () => void }) {
  if (!board) {
    return (
      <div className="mt-4 grid gap-3" aria-busy>
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="pl-skel h-[120px] rounded-[20px]" />
        ))}
      </div>
    );
  }
  if (board.error && !board.items.length) {
    return (
      <div className="pl-card mt-4 p-6 text-center">
        <p className="font-bold">Messages unavailable</p>
        <p className="pl-muted mt-1 text-[14px]">{board.error}</p>
      </div>
    );
  }
  if (!board.items.length) {
    return (
      <div className="pl-card mt-4 flex flex-col items-center p-8 text-center">
        <p className="text-[17px] font-bold">Nothing here yet</p>
        <p className="pl-muted mt-1 max-w-sm text-[14px]">
          {filter === "all" ? "Be the first: send us a message above." : `No ${kindMeta(filter).plural.toLowerCase()} shared yet.`}
        </p>
      </div>
    );
  }
  return (
    <>
      <ul className="mt-4 grid gap-3">
        {board.items.map((item) => (
          <li key={item.id}>
            <MessageCard item={item} />
          </li>
        ))}
      </ul>
      {board.more && (
        <div className="mt-4 flex justify-center">
          <button type="button" className="pl-more" onClick={onMore} disabled={board.loadingMore}>
            {board.loadingMore ? "Loading…" : "Show more"}
          </button>
        </div>
      )}
    </>
  );
}

export function MessageCard({ item, own = false }: { item: FeedbackItem; own?: boolean }) {
  const meta = kindMeta(item.kind);
  const game = item.game ? GAME_TITLES.get(item.game) : null;
  return (
    <article className="pl-card fb-card p-4 sm:p-5">
      <header className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px]">
        <span className="fb-badge" style={{ "--fb-c": meta.color } as CSSProperties}>
          <KindIcon kind={item.kind} />
          {meta.label}
        </span>
        {game && (
          <Link href={gamePath(item.game!)} className="fb-game">
            {game}
          </Link>
        )}
        {own && <span className={`fb-status ${item.approved ? "is-public" : ""}`}>{item.approved ? "Public" : "Waiting for review"}</span>}
        <span className="pl-muted ml-auto">
          {item.name ?? "Anonymous"} · <time dateTime={item.createdAt}>{ago(item.createdAt)}</time>
        </span>
      </header>
      <p className="mt-2.5 text-[15px] leading-relaxed break-words whitespace-pre-line">{item.message}</p>
      {item.reply && (
        <div className="fb-reply mt-3.5 rounded-2xl p-3.5">
          <p className="flex items-center gap-2 text-[13px] font-bold">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.svg" alt="" width={18} height={18} className="rounded-[5px]" />
            Reply from the Oolo team
            <span className="pl-muted font-medium">· {ago(item.reply.at)}</span>
          </p>
          <p className="mt-1.5 text-[14.5px] leading-relaxed break-words whitespace-pre-line">{item.reply.text}</p>
        </div>
      )}
    </article>
  );
}

const RTF = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
/** "3 days ago"; past a month, the date. */
function ago(iso: string) {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return RTF.format(-Math.floor(s / 60), "minute");
  if (s < 86400) return RTF.format(-Math.floor(s / 3600), "hour");
  if (s < 30 * 86400) return RTF.format(-Math.floor(s / 86400), "day");
  return new Date(iso).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
}

export function KindIcon({ kind }: { kind: FeedbackKind }) {
  const path = {
    suggestion: "M12 2a7 7 0 0 0-4 12.7V17a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-2.3A7 7 0 0 0 12 2zM9 20h6v1a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z",
    bug: "M9 3.5l1.6 1.6a4 4 0 0 1 2.8 0L15 3.5l1.4 1.4-1.3 1.3A4 4 0 0 1 16 8h-8a4 4 0 0 1 .9-1.8L7.6 4.9zM5 10h3V9h8v1h3v2h-3v1h3v2h-3.2A4 4 0 0 1 13 18.9V12h-2v6.9A4 4 0 0 1 8.2 15H5v-2h3v-1H5z",
    feedback: "M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-4.4 3.5A1 1 0 0 1 3 20.7V5a2 2 0 0 1 1-2zm4 7a1.3 1.3 0 1 0 0 2.6A1.3 1.3 0 0 0 8 10zm4 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm4 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z",
    "game-idea": "M7.5 6.5h9A5.5 5.5 0 0 1 22 12v2.8a3.2 3.2 0 0 1-5.8 1.9L14.8 15H9.2l-1.4 1.7A3.2 3.2 0 0 1 2 14.8V12a5.5 5.5 0 0 1 5.5-5.5zM7.2 9v1.3H5.9v1.6h1.3v1.3h1.6v-1.3h1.3v-1.6H8.8V9zM16.3 9.8a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z",
    other: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM7 10.7a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6zm5 0a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6zm5 0a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6z",
  }[kind];
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden>
      <path d={path} />
    </svg>
  );
}
