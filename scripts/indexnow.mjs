// Tells Bing (and other IndexNow engines: Yandex, Seznam, Naver…) that pages on oolo.live are new or changed,
// so they crawl them right away instead of waiting to find them. https://www.indexnow.org
//
//   npm run indexnow                       → submit every URL in the live sitemap
//   npm run indexnow -- /games/glaze /     → submit only these paths
//
// Run it after a deploy that adds or changes pages. The key is public by design: IndexNow checks that
// https://oolo.live/<key>.txt contains it, which proves we own the site.

const HOST = "oolo.live";
const ORIGIN = `https://${HOST}`;
const KEY = "bd38307669ec7e22d7ee19419ef966a9";

async function sitemapUrls() {
  const xml = await fetch(`${ORIGIN}/sitemap.xml`).then((r) => {
    if (!r.ok) throw new Error(`sitemap.xml: HTTP ${r.status}`);
    return r.text();
  });
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
}

const args = process.argv.slice(2);
const urlList = args.length ? args.map((p) => new URL(p, ORIGIN).href) : await sitemapUrls();

const keyCheck = await fetch(`${ORIGIN}/${KEY}.txt`).then((r) => (r.ok ? r.text() : ""));
if (keyCheck.trim() !== KEY) {
  console.error(`Key file ${ORIGIN}/${KEY}.txt is not live yet. Deploy first, then run this again.`);
  process.exit(1);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `${ORIGIN}/${KEY}.txt`, urlList }),
});

// 200 = accepted, 202 = accepted (key check pending). Anything else is a problem worth seeing.
console.log(`IndexNow: HTTP ${res.status} for ${urlList.length} URL(s)`);
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
urlList.forEach((u) => console.log(`  ${u}`));
