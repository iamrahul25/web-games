/**
 * Site-wide light/dark theme.
 *
 * The choice lives in localStorage ("oolo:theme") and on <html data-theme="light|dark">. An inline script in the
 * root layout applies a saved choice before first paint. With no saved choice, pages follow the device setting
 * (CSS `prefers-color-scheme`), and `data-theme` is absent.
 */
export type Theme = "light" | "dark";

export const THEME_KEY = "oolo:theme";
export const THEME_EVENT = "oolo:themechange";

/** The theme in effect right now: the saved choice, else the device setting. */
export function currentTheme(): Theme {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}
  window.dispatchEvent(new CustomEvent<Theme>(THEME_EVENT, { detail: theme }));
}

export function toggleTheme() {
  setTheme(currentTheme() === "dark" ? "light" : "dark");
}

/** Calls back whenever the effective theme changes (toggle, another tab, or the device setting). */
export function onThemeChange(cb: (t: Theme) => void): () => void {
  const fire = () => cb(currentTheme());
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (e: StorageEvent) => {
    if (e.key !== THEME_KEY) return;
    if (e.newValue === "light" || e.newValue === "dark") document.documentElement.dataset.theme = e.newValue;
    else delete document.documentElement.dataset.theme;
    fire();
  };
  window.addEventListener(THEME_EVENT, fire);
  window.addEventListener("storage", onStorage);
  mq.addEventListener("change", fire);
  return () => {
    window.removeEventListener(THEME_EVENT, fire);
    window.removeEventListener("storage", onStorage);
    mq.removeEventListener("change", fire);
  };
}
