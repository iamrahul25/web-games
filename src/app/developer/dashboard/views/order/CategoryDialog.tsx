"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import CategoryIcon, { SYMBOLS } from "@/components/home/CategoryIcon";
import type { CategoryData } from "@/games/categories";

export type CategoryLook = Pick<CategoryData, "title" | "label" | "icon" | "color">;

/** All dark enough for the white symbol on them. */
const COLORS = ["#DC2626", "#E11D48", "#C026D3", "#7C3AED", "#4F46E5", "#2563EB", "#0284C7", "#0E7490", "#0F766E", "#15803D", "#A16207", "#B7791F", "#C2410C", "#EA580C", "#64748B", "#334155"];

const FIELD = "mt-1 h-9 w-full rounded-lg bg-(--d-hover) px-3 text-sm ring-1 ring-(--d-line) outline-none focus:ring-2 focus:ring-(--d-accent)";

/** The name, icon and color of a new category or of one that is there already. */
export function CategoryDialog({ category, used, games, onSave, onClose }: { category: CategoryData | null; /** Colors other categories have. */ used: Set<string>; /** How many ticked games go into a new one. */ games: number; onSave: (look: CategoryLook) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState(category?.title ?? "");
  const [label, setLabel] = useState(category?.label ?? "");
  const [icon, setIcon] = useState(category?.icon ?? "star");
  const [color, setColor] = useState(category?.color ?? COLORS.find((c) => !used.has(c)) ?? COLORS[0]);
  useEffect(() => box.current?.showModal(), []);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title: title.trim(), label: label.trim() && label.trim() !== title.trim() ? label.trim() : undefined, icon, color });
  };
  // A game's own icon can be set in categories.json: keep it as a choice.
  const icons = Object.keys(SYMBOLS).includes(icon) || !category ? Object.keys(SYMBOLS) : [category.icon, ...Object.keys(SYMBOLS)];

  return (
    <dialog
      ref={box}
      onClose={onClose}
      onPointerDown={(e) => e.target === e.currentTarget && box.current?.close()}
      aria-labelledby="category-dialog-title"
      className="m-auto w-[min(400px,calc(100vw-32px))] rounded-2xl border border-(--d-line) bg-(--d-card) p-0 text-(--d-ink) shadow-2xl backdrop:bg-black/40"
    >
      <form onSubmit={save} className="p-5">
        <div className="flex items-center gap-2.5">
          <CategoryIcon icon={icon} color={color} size={32} />
          <h2 id="category-dialog-title" className="min-w-0 truncate text-base font-semibold">
            {title.trim() || (category ? category.title : "New category")}
          </h2>
        </div>
        <label className="mt-4 block text-xs font-medium text-(--d-sub)">
          Name
          <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={40} required placeholder="Card games" autoFocus autoComplete="off" className={`${FIELD} text-(--d-ink)`} />
        </label>
        <label className="mt-3 block text-xs font-medium text-(--d-sub)">
          Short name for its button (optional)
          <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={24} placeholder={title.trim() || "Cards"} autoComplete="off" className={`${FIELD} text-(--d-ink)`} />
        </label>
        <fieldset className="mt-3">
          <legend className="text-xs font-medium text-(--d-sub)">Icon</legend>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {icons.map((name) => (
              <button key={name} type="button" onClick={() => setIcon(name)} aria-label={name} aria-pressed={icon === name} title={name} className="rounded-[11px] p-0.5 aria-pressed:ring-2 aria-pressed:ring-(--d-accent)">
                <CategoryIcon icon={name} color={icon === name ? color : "#8b8b96"} size={28} />
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="mt-3">
          <legend className="text-xs font-medium text-(--d-sub)">Color</legend>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {COLORS.map((c) => (
              <button key={c} type="button" onClick={() => setColor(c)} aria-label={c} aria-pressed={color.toUpperCase() === c} className="rounded-full p-0.5 aria-pressed:ring-2 aria-pressed:ring-(--d-accent)">
                <span className="block h-6 w-6 rounded-full" style={{ background: c }} />
              </button>
            ))}
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Another color" title="Another color" className="h-7 w-9 cursor-pointer rounded-md bg-transparent" />
          </div>
        </fieldset>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={() => box.current?.close()} className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-(--d-sub) hover:bg-(--d-hover)">
            Cancel
          </button>
          <button type="submit" disabled={!title.trim()} className="rounded-lg bg-[#1072ed] px-3.5 py-1.5 text-[13px] font-semibold text-white hover:brightness-110 disabled:opacity-50">
            {category ? "Done" : games ? `Create with ${games} ${games === 1 ? "game" : "games"}` : "Create"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
