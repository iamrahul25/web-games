"use client";

// Messages from the /feedback page. Nothing is public until approved here; a reply shows under the message on that page.
import Link from "next/link";
import { type CSSProperties, useCallback, useEffect, useState } from "react";
import { LIVE_GAMES } from "@/games/registry";
import { FEEDBACK_KINDS, type FeedbackItem, type FeedbackKind, kindMeta } from "@/lib/feedback";
import type { ViewProps } from "../DeveloperApp";
import { ApiError, api } from "../api";
import { Skeleton } from "../charts";
import { ago } from "../format";
import { ErrorBox } from "./common";

type Status = "pending" | "approved" | "all";
interface AdminItem extends FeedbackItem {
  approved: boolean;
  approvedAt: string | null;
  userId: string | null;
  email: string | null;
  fullName: string | null;
}
interface AdminPage {
  items: AdminItem[];
  more: boolean;
  counts: { pending: number; approved: number };
}

const GAME_TITLES = new Map(LIVE_GAMES.map((g) => [g.slug, g.title]));
const STATUSES: { id: Status; label: string }[] = [
  { id: "pending", label: "To review" },
  { id: "approved", label: "Public" },
  { id: "all", label: "All" },
];

export function FeedbackAdminView({ stamp, setBusy }: Pick<ViewProps, "stamp" | "setBusy">) {
  const [status, setStatus] = useState<Status>("pending");
  const [kind, setKind] = useState<FeedbackKind | "all">("all");
  const [page, setPage] = useState<AdminPage | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const query = useCallback(
    (before?: string) => {
      const q = new URLSearchParams({ status });
      if (kind !== "all") q.set("kind", kind);
      if (before) q.set("before", before);
      return `/api/feedback/admin?${q}`;
    },
    [status, kind],
  );

  const load = useCallback(async () => {
    setBusy(true);
    try {
      setPage(await api<AdminPage>(query()));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, String(e)));
    } finally {
      setBusy(false);
    }
  }, [query, setBusy]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads the list when the filters or the refresh button change
    load();
  }, [load, stamp]);

  const more = async () => {
    if (!page?.items.length) return;
    setLoadingMore(true);
    try {
      const next = await api<AdminPage>(query(page.items.at(-1)!.id));
      setPage((p) => p && { ...next, items: [...p.items, ...next.items] });
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, String(e)));
    } finally {
      setLoadingMore(false);
    }
  };

  /** Puts a changed message in place, or takes it out of a list it no longer belongs to, and fixes the counts. */
  const changed = (before: AdminItem, after: AdminItem | null) => {
    setPage((p) => {
      if (!p) return p;
      const counts = { ...p.counts };
      if (before.approved) counts.approved--;
      else counts.pending--;
      if (after?.approved) counts.approved++;
      else if (after) counts.pending++;
      const fits = after && (status === "all" || (status === "approved") === after.approved);
      const items = fits ? p.items.map((i) => (i.id === after.id ? after : i)) : p.items.filter((i) => i.id !== before.id);
      return { ...p, items, counts };
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div role="radiogroup" aria-label="Status" className="flex rounded-lg bg-(--d-hover) p-0.5 ring-1 ring-(--d-line)">
          {STATUSES.map((s) => {
            const n = s.id === "pending" ? page?.counts.pending : s.id === "approved" ? page?.counts.approved : page ? page.counts.pending + page.counts.approved : undefined;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={status === s.id}
                onClick={() => setStatus(s.id)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition ${status === s.id ? "bg-(--d-card) text-(--d-ink) shadow-sm ring-1 ring-(--d-line)" : "text-(--d-sub) hover:text-(--d-ink)"}`}
              >
                {s.label}
                {n !== undefined && <span className={`tnum rounded-full px-1.5 text-[11px] ${s.id === "pending" && n > 0 ? "bg-(--d-accent) text-white" : "bg-(--d-line) text-(--d-sub)"}`}>{n}</span>}
              </button>
            );
          })}
        </div>
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as FeedbackKind | "all")}
          aria-label="Kind"
          className="h-9 rounded-lg bg-(--d-card) px-2.5 text-[13px] font-medium ring-1 ring-(--d-line)"
        >
          <option value="all">Every kind</option>
          {FEEDBACK_KINDS.map((k) => (
            <option key={k.id} value={k.id}>
              {k.plural}
            </option>
          ))}
        </select>
        <Link href="/feedback" target="_blank" className="ml-auto text-[13px] font-medium text-(--d-accent) hover:underline">
          Open the public page ↗
        </Link>
      </div>

      {error && !page ? (
        <ErrorBox error={error} retry={load} />
      ) : !page ? (
        <Skeleton className="h-[420px]" />
      ) : page.items.length === 0 ? (
        <div className="dash-card p-10 text-center">
          <p className="font-semibold">{status === "pending" ? "All caught up" : "No messages"}</p>
          <p className="mt-1 text-sm text-(--d-sub)">{status === "pending" ? "Nothing is waiting for review." : "Nothing matches these filters."}</p>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {page.items.map((item) => (
              <li key={item.id}>
                <AdminCard item={item} onChange={changed} />
              </li>
            ))}
          </ul>
          {page.more && (
            <div className="flex justify-center">
              <button type="button" onClick={more} disabled={loadingMore} className="rounded-lg px-4 py-2 text-sm font-medium ring-1 ring-(--d-line) hover:bg-(--d-hover)">
                {loadingMore ? "Loading…" : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function AdminCard({ item, onChange }: { item: AdminItem; onChange: (before: AdminItem, after: AdminItem | null) => void }) {
  const meta = kindMeta(item.kind);
  const [draft, setDraft] = useState(item.reply?.text ?? "");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState<"approve" | "reply" | "delete" | null>(null);
  const [error, setError] = useState("");

  const patch = async (body: { approved?: boolean; reply?: string }, what: "approve" | "reply") => {
    setSaving(what);
    setError("");
    try {
      const { item: next } = await api<{ item: AdminItem }>(`/api/feedback/admin/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (what === "reply") setEditing(false);
      onChange(item, next);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(null);
    }
  };

  const remove = async () => {
    if (!confirm("Delete this message for good? This can't be undone.")) return;
    setSaving("delete");
    setError("");
    try {
      await api(`/api/feedback/admin/${item.id}`, { method: "DELETE" });
      onChange(item, null);
    } catch (e) {
      setError((e as Error).message);
      setSaving(null);
    }
  };

  const game = item.game ? GAME_TITLES.get(item.game) ?? item.game : null;

  return (
    <article className="dash-card p-4 sm:p-5">
      <header className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px]">
        <span className="inline-flex h-6 items-center rounded-full px-2.5 font-semibold" style={{ color: meta.color, background: `color-mix(in srgb, ${meta.color} 13%, transparent)` } as CSSProperties}>
          {meta.label}
        </span>
        {game && <span className="font-medium text-(--d-sub)">{game}</span>}
        <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold ${item.approved ? "bg-(--good)/15 text-(--good)" : "bg-(--d-hover) text-(--d-sub)"}`}>
          {item.approved ? "Public" : "Not public"}
        </span>
        <span className="ml-auto text-(--d-faint)">
          {item.userId ? (
            <Link href={`#players/${item.userId}`} className="text-(--d-sub) hover:text-(--d-ink) hover:underline" title={item.email ?? undefined}>
              {item.fullName || item.name} {item.email && <span className="text-(--d-faint)">· {item.email}</span>}
            </Link>
          ) : (
            "Guest (anonymous)"
          )}{" "}
          · <time dateTime={item.createdAt} title={new Date(item.createdAt).toLocaleString()}>{ago(item.createdAt)}</time>
        </span>
      </header>

      <p className="mt-3 text-[15px] leading-relaxed break-words whitespace-pre-line">{item.message}</p>

      {item.reply && !editing && (
        <div className="mt-3 rounded-lg border-l-[3px] border-[#fdd535] bg-(--d-hover) p-3">
          <p className="text-xs font-semibold text-(--d-sub)">Your reply · {ago(item.reply.at)}</p>
          <p className="mt-1 text-sm leading-relaxed break-words whitespace-pre-line">{item.reply.text}</p>
        </div>
      )}

      {editing && (
        <div className="mt-3">
          <label htmlFor={`reply-${item.id}`} className="text-xs font-semibold text-(--d-sub)">
            Reply (shows under the message on the public page)
          </label>
          <textarea
            id={`reply-${item.id}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            maxLength={2000}
            autoFocus
            className="mt-1.5 block w-full resize-y rounded-lg bg-(--d-card) p-2.5 text-sm ring-1 ring-(--d-line) focus:ring-2 focus:ring-(--d-accent) focus:outline-none"
          />
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm font-medium text-(--critical)">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => patch({ approved: !item.approved }, "approve")}
          disabled={saving !== null}
          className={`rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition disabled:opacity-50 ${item.approved ? "ring-1 ring-(--d-line) hover:bg-(--d-hover)" : "bg-(--d-accent) text-white hover:brightness-110"}`}
        >
          {saving === "approve" ? "Saving…" : item.approved ? "Hide from page" : "Approve"}
        </button>
        {editing ? (
          <>
            <button
              type="button"
              onClick={() => patch({ reply: draft }, "reply")}
              disabled={saving !== null || draft.trim() === (item.reply?.text ?? "")}
              className="rounded-lg px-3.5 py-1.5 text-[13px] font-semibold ring-1 ring-(--d-line) hover:bg-(--d-hover) disabled:opacity-50"
            >
              {saving === "reply" ? "Saving…" : draft.trim() ? (item.reply ? "Save reply" : "Post reply") : "Remove reply"}
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(item.reply?.text ?? "");
                setEditing(false);
              }}
              className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-(--d-sub) hover:bg-(--d-hover)"
            >
              Cancel
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setEditing(true)} disabled={saving !== null} className="rounded-lg px-3.5 py-1.5 text-[13px] font-semibold ring-1 ring-(--d-line) hover:bg-(--d-hover)">
            {item.reply ? "Edit reply" : "Reply"}
          </button>
        )}
        <button type="button" onClick={remove} disabled={saving !== null} className="ml-auto rounded-lg px-3 py-1.5 text-[13px] font-medium text-(--critical) hover:bg-(--d-hover) disabled:opacity-50">
          {saving === "delete" ? "Deleting…" : "Delete"}
        </button>
      </div>
      {!item.approved && item.reply && <p className="mt-2 text-xs text-(--d-faint)">Approve it so players can see your reply.</p>}
    </article>
  );
}
