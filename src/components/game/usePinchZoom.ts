"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Two-finger zoom and pan for a board whose cells get small on a phone, for the React games. It matches GS.pinch in
 * public/shared/gshell.js (the standalone games). One finger still plays as before: the board only ever sees
 * single-finger touches. A second finger turns the touch into a zoom, and `onCancel` lets the board drop whatever the
 * first finger had started. The board is scaled with a CSS transform, so a board that maps touches through
 * getBoundingClientRect needs no change.
 *
 * Attach the returned ref to the board's wrapper, and show the "Reset zoom" button (while `zoomed`) and the hint
 * outside that wrapper, or they would zoom too. `resetKey` resets the zoom when it changes (e.g. the level id).
 */
export function usePinchZoom<T extends HTMLElement>({
  onCancel,
  small,
  resetKey,
  max = 3,
}: {
  onCancel?: () => void;
  /** True when the board's cells are small enough to be worth a "Pinch to zoom" hint. */
  small?: (el: T) => boolean;
  resetKey?: unknown;
  max?: number;
}) {
  const ref = useRef<T>(null);
  const [zoomed, setZoomed] = useState(false);
  const [hint, setHint] = useState(false);
  const api = useRef<{ reset: () => void }>({ reset: () => {} });
  const cancel = useRef(onCancel);
  const isSmall = useRef(small);
  useEffect(() => {
    cancel.current = onCancel;
    isSmall.current = small;
  });

  useEffect(() => {
    const el = ref.current;
    const stage = el?.closest<HTMLElement>(".gshell-stage") ?? el?.parentElement;
    if (!el || !stage) return;
    stage.style.touchAction = "none";
    stage.style.overflow = "hidden";
    let s = 1;
    let tx = 0;
    let ty = 0;
    const pts = new Map<number, { x: number; y: number }>();
    let gesture: { d0: number; s0: number; base: Box; u: number; v: number } | null = null;
    let swallow = false;
    let quietUntil = 0;

    const apply = () => {
      el.style.transformOrigin = "0 0";
      el.style.transform = s === 1 ? "" : `translate(${tx}px, ${ty}px) scale(${s})`;
      setZoomed(s !== 1);
    };
    // keep the zoomed board over the stage: it may not slide off it, and while smaller than the stage it stays inside
    const clamp = (base: Box) => {
      s = Math.min(max, Math.max(1, s));
      if (s < 1.02) {
        s = 1;
        tx = ty = 0;
        return;
      }
      const S = stage.getBoundingClientRect();
      const axis = (b: number, size: number, lo: number, hi: number, t: number) => {
        const big = size * s;
        const min = big > hi - lo ? hi - big : lo;
        const maxL = big > hi - lo ? lo : hi - big;
        return Math.min(maxL, Math.max(min, b + t)) - b;
      };
      tx = axis(base.left, base.width, S.left, S.right, tx);
      ty = axis(base.top, base.height, S.top, S.bottom, ty);
    };
    const baseRect = (): Box => {
      const r = el.getBoundingClientRect();
      return { left: r.left - tx, top: r.top - ty, width: r.width / s, height: r.height / s };
    };
    const two = () => [...pts.values()].slice(0, 2);
    const mid = (p: { x: number; y: number }[]) => ({ x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 });
    const dist = (p: { x: number; y: number }[]) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) || 1;
    const stop = (e: Event) => {
      e.stopImmediatePropagation();
      e.preventDefault();
    };

    const down = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2 && !gesture) {
        const p = two();
        const m = mid(p);
        const base = baseRect();
        gesture = { d0: dist(p), s0: s, base, u: (m.x - base.left - tx) / s, v: (m.y - base.top - ty) / s };
        if (!swallow) cancel.current?.();
        swallow = true;
        setHint(false);
      }
      if (swallow) stop(e);
    };
    const move = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (gesture && pts.size >= 2) {
        const p = two();
        const m = mid(p);
        const g = gesture;
        s = Math.min(max, Math.max(1, g.s0 * (dist(p) / g.d0)));
        tx = m.x - g.base.left - g.u * s;
        ty = m.y - g.base.top - g.v * s;
        clamp(g.base);
        apply();
      }
      if (swallow) stop(e);
    };
    const end = (e: PointerEvent) => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pts.size < 2) gesture = null;
      if (swallow) {
        stop(e);
        // the fingers of a zoom never count as a tap, even the one lifted last
        if (pts.size === 0) {
          swallow = false;
          quietUntil = performance.now() + 350;
        }
      }
    };
    const click = (e: MouseEvent) => {
      if (swallow || performance.now() < quietUntil) stop(e);
    };
    stage.addEventListener("pointerdown", down, true);
    stage.addEventListener("pointermove", move, true);
    stage.addEventListener("pointerup", end, true);
    stage.addEventListener("pointercancel", end, true);
    stage.addEventListener("click", click, true);

    api.current.reset = () => {
      s = 1;
      tx = ty = 0;
      apply();
    };
    const ro = new ResizeObserver(() => api.current.reset());
    ro.observe(stage);
    return () => {
      ro.disconnect();
      stage.removeEventListener("pointerdown", down, true);
      stage.removeEventListener("pointermove", move, true);
      stage.removeEventListener("pointerup", end, true);
      stage.removeEventListener("pointercancel", end, true);
      stage.removeEventListener("click", click, true);
    };
  }, [max]);

  // a new level starts unzoomed; on a touch screen with small cells, say once per visit that pinching works
  useEffect(() => {
    api.current.reset();
    const el = ref.current;
    if (!el || !matchMedia("(pointer: coarse)").matches || !isSmall.current?.(el)) return;
    const KEY = "oolo.pinchHint.react";
    try {
      if (sessionStorage.getItem(KEY) === "1") return;
      sessionStorage.setItem(KEY, "1");
    } catch {
      return;
    }
    const show = setTimeout(() => setHint(true), 0);
    const hide = setTimeout(() => setHint(false), 3500);
    return () => {
      clearTimeout(show);
      clearTimeout(hide);
    };
  }, [resetKey]);

  return { ref, zoomed, hint, reset: () => api.current.reset() };
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}
