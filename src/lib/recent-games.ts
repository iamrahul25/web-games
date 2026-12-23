/** The games opened last in this browser, newest first, for the home page's "Recently played" row. */
const KEY = "oolo:recent";
const KEEP = 12;

/** Slugs with commas between them. An older visit left only one slug, which reads the same. */
export function readRecent(): string {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function rememberGame(slug: string) {
  const others = readRecent().split(",").filter((s) => s && s !== slug);
  try {
    localStorage.setItem(KEY, [slug, ...others].slice(0, KEEP).join(","));
  } catch {}
}
