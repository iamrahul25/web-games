/**
 * Freezes a standalone game in its frame while a popup covers it or its page is left, and returns the way to carry on.
 * Its animation frames are held back, which stops the action games (they all cap the time step, so nothing jumps
 * afterwards), and it is told its tab is hidden, which many games answer by pausing their timers and sound.
 */
export function freezeGame(frame: HTMLIFrameElement | null): () => void {
  try {
    const win = frame?.contentWindow;
    const doc = frame?.contentDocument;
    if (!win || !doc) return () => {};
    const request = win.requestAnimationFrame;
    const cancel = win.cancelAnimationFrame;
    const held = new Map<number, FrameRequestCallback>();
    // Ids far above the browser's own, so cancelling a held frame can't cancel a real one.
    let id = 1e9;
    win.requestAnimationFrame = (cb) => {
      held.set(++id, cb);
      return id;
    };
    win.cancelAnimationFrame = (n) => {
      if (!held.delete(n)) cancel.call(win, n);
    };
    Object.defineProperty(doc, "hidden", { configurable: true, get: () => true });
    doc.dispatchEvent(new Event("visibilitychange"));
    return () => {
      if (frame.contentWindow !== win) return; // the game was closed meanwhile (GameFrame)
      win.requestAnimationFrame = request;
      win.cancelAnimationFrame = cancel;
      held.forEach((cb) => request.call(win, cb));
      delete (doc as { hidden?: boolean }).hidden;
      doc.dispatchEvent(new Event("visibilitychange"));
    };
  } catch {
    return () => {}; // not ours
  }
}

/** The standalone game's frame on the page a top bar button belongs to, if there is one. */
export const gameFrame = (button: HTMLElement | null) => button?.closest("main")?.querySelector<HTMLIFrameElement>('iframe[title$=" game"]') ?? null;

/** Hands the keyboard back to the game after a button of the page was used, so Space doesn't press that button again. */
export function focusGame(button: HTMLElement | null) {
  const frame = gameFrame(button);
  if (!frame) return;
  button?.blur();
  frame.contentWindow?.focus();
}

/** Gives a game that has just opened the keyboard, unless the player is already using something else on the page. */
export function focusOpenedGame(frame: HTMLIFrameElement) {
  const at = document.activeElement;
  const free = !at || at === document.body || at === frame;
  if (free && !document.querySelector("dialog[open]")) frame.contentWindow?.focus();
}
