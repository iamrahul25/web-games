"use client";

import type { ApiError } from "../api";

export function ErrorBox({ error, retry }: { error: ApiError; retry: () => void }) {
  return (
    <div className="dash-card mx-auto mt-6 max-w-lg p-6 text-center">
      <p className="font-semibold">Couldn&apos;t load this view</p>
      <p className="mt-1 text-sm text-(--d-sub)">{error.message}</p>
      <button type="button" onClick={retry} className="mt-4 rounded-lg px-4 py-2 text-sm font-medium ring-1 ring-(--d-line) hover:bg-(--d-hover)">
        Try again
      </button>
    </div>
  );
}

/** A small "i" that explains a number on hover. */
export function Info({ text }: { text: string }) {
  return (
    <span title={text} aria-label={text} className="ml-1 inline-flex h-3.5 w-3.5 cursor-help items-center justify-center rounded-full text-[9px] font-bold text-(--d-faint) ring-1 ring-(--d-line)">
      i
    </span>
  );
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="min-w-0">
      <div className="truncate text-xs text-(--d-sub)">{label}</div>
      <div className="mt-1 text-xl font-semibold tracking-tight">{value}</div>
      {sub && <div className="mt-0.5 truncate text-xs text-(--d-faint)">{sub}</div>}
    </div>
  );
}
