// Carrom: elite bot vs elite bot from the break. The game keeps its state in a closure; we catch the live save object
// when the game serialises it (JSON.stringify(save)), then turn the human seat into a bot before the first turn.
import { launch, record, sleep } from "../rec.mjs";
const SECONDS = +(process.env.SECS ?? 13);
const b = await launch();
await record(b, {
  name: process.env.NAME ?? "carrom", url: "/carrom/index.html", mobile: process.env.MOBILE !== "0", seconds: SECONDS,
  initScript: () => {
    localStorage.setItem("carrom-v1", JSON.stringify({ people: 1, bots: 1, level: "elite", mode: "classic", fast: false, sound: true, seen: true, next: 0, game: null }));
    const orig = JSON.stringify;
    JSON.stringify = function (v, ...r) { if (v && typeof v === "object" && "striker" in v && "game" in v) window.__save = v; return orig.call(this, v, ...r); };
  },
  setup: async (p) => {
    await p.click("#bPlay");
    await p.evaluate(() => { const G = window.__save.game; G.human.fill(false);
      // the seat was drawn as a person before we took it over: redraw it as the bot it now is
      const A = window.CarromArt, el = document.getElementById("seat0"), c = +(el.className.match(/p(d)/) || [0, 0])[1];
      el.querySelector(".avatar").innerHTML = A.face(c, true); el.querySelector(".who p").textContent = A.BOTS[c];
      const st = document.getElementById("status"); st.innerHTML = st.innerHTML.replace("You</b> break", A.BOTS[c] + "</b> breaks").replace(/^You break/, A.BOTS[c] + " breaks");
    });
    await sleep(+(process.env.SKIP ?? 0));
  },
  play: async (p, ms) => { await sleep(ms); },
});
await b.close();
