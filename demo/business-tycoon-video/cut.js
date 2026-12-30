// The film, scene by scene. len: seconds in the film. stage: sets the real game up. acts: [when, what] while it runs. speed: [t, how
// fast the game's clock runs]. words: [text, from, to, { size, y }], *word* is yellow. A longer or shorter voice: change len.
const H = 640, FRIENDS = ["Riya", "Kabir", "Neha", "Arjun"], CODE = "YAAR5";
/** The part of the page with the players and the board. */
const BOARD = [0, 470];
const at = (E, name) => E.TILES.findIndex((t) => t.name === name);
/** A game in the middle: who owns what ("Mumbai:4" has a hotel). */
function position(E, humans, owns, more = {}) {
  const g = E.fresh({ humans, limit: 30, first: 0 }); g.round = more.round ?? 9;
  owns.forEach((list, p) => { for (const x of list.split(" ").filter(Boolean)) { const [n, lv = 0] = x.split(":"); const t = at(E, n); if (t < 0) throw new Error(n); g.own[t] = p; g.lv[t] = +lv; } });
  g.players.forEach((p, i) => { p.cash = more.cash?.[i] ?? 9000; p.pos = more.pos?.[i] ?? 0; }); return Object.assign(g, more.g);
}
const dice = (phone, ...list) => { const q = [...list]; let k = 7; phone.win.TycoonEngine.setRandom(() => (q.length ? (q.shift() - .5) / 6 : (k = k * 16807 % 2147483647) / 2147483647)); };
/** Opens the page with this game going on. */
async function playing(api, g, more = {}) {
  const p = await api.phone({ full: more.full, save: { ...more.save, game: { g, colours: more.colours ?? [0, 1, 2, 3].slice(0, g.n), level: "hard", log: [] } } }, 390, H);
  dice(p, ...(more.dice ?? [])); p.$("#bKeep").click(); return p;
}
/** The room server's side for one phone. */
function room(me, count = 1) {
  const s = { name: FRIENDS[me], count, state: "lobby", view: () => ({ code: CODE, game: "business-tycoon", state: s.state, options: { length: "quick", bots: 0, level: "medium" }, min: 2, max: 4, host: "p0", you: "p" + me, open: false,
    players: FRIENDS.slice(0, s.count).map((name, i) => ({ id: "p" + i, name, online: true, look: i, wins: 0, again: false })), rounds: 0, again: null, looks: 4, chairs: s.state === "playing" ? chairs(s.count) : null }),
    call: async (k) => (["create", "join", "peek"].includes(k) ? { ok: true, secret: "s" + me, room: s.view() } : { ok: true }) };
  return s;
}
const chairs = (n) => FRIENDS.slice(0, n).map((name, i) => ({ id: "p" + i, look: i, name, bot: false, left: false, away: false, online: true }));
const copy = (x) => JSON.parse(JSON.stringify(x));

export const SCENES = [
  { id: "hook", len: 3.5, pre: .3, cut: false, speed: [[0, 1.7], [1.35, 1.7], [1.6, .75], [3.5, .8]],
    words: [["Friend's hotel\nin *MUMBAI…*", -1, 1.45, { size: 134 }], ["Rent: *₹22,550* 😭", 1.45, 99, { size: 122, y: 45 }]], top: [[.5, 0], [.9, 1], [1.6, 1], [1.95, 0]],
    async stage(api) {
      const g = position(api.E, [true, false, false, false], ["Patna Kolkata Goa", "Delhi:4 Mumbai:4 Shimla", "Pune:1 Hyderabad:1 Ahmedabad:2 Jodhpur", "Kochi Chennai Lucknow"], { pos: [31, 12, 21, 4], cash: [22900, 8200, 6100, 7400] });
      const p = await playing(api, g, { dice: [1, 2] }); api.tap(.22, p, '#panel [data-key="roll"]', { lead: .2 }); api.shakeAt(1.5, 1.3); return { p };
    },
    draw({ p }, t, { track, $ }) { const [x, y, s, r] = track([[0, 540, 455, 2.6, 0], [.55, 540, 455, 2.6, 0], [1.2, 110, 210, 3.9, -2], [1.5, 110, 210, 3.95, -2], [1.95, 540, 455, 2.6, 0], [3.5, 540, 455, 2.66, 1]], t); p.place(x, y, s, r, BOARD); $("flash").style.opacity = t > 1.45 ? .75 * Math.max(0, 1 - (t - 1.45) / .6) : 0; } },

  { id: "board", len: 3.5, pre: 1.0, speed: [[0, 2.1]], top: [[0, 1], [3.5, 1]], words: [["*BUSINESS*\n*TYCOON*", .02, 99, { size: 176, y: -20 }]],
    async stage(api) {
      const g = position(api.E, [true, false, false, false], ["Patna:2 Lucknow:3 Varanasi:2 Kolkata", "Delhi:4 Mumbai:4 Shimla Railways", "Pune:1 Hyderabad:2 Ahmedabad:1 Jaipur", "Kochi:3 Vizag:4 Goa:3 Chennai"], { pos: [6, 10, 20, 26], cash: [9000, 12400, 1500, 1700], g: { turn: 1 } });
      return { p: await playing(api, g, { dice: [3, 4, 2, 5, 6, 3, 4, 1] }) };
    },
    draw({ p }, t, { track }) { const [y, s, r] = track([[0, 520, 2.62, -4], [3.5, 520, 2.5, 3]], t); p.place(540, y, s, r, BOARD); } },

  { id: "room", len: 7, speed: [[0, 1.2]], words: [["Friends *far away?*", .02, 1.25, { size: 112, y: 55 }], ["*Create a room*", 1.25, 2.4, { size: 144, y: 40 }], ["Send the *link*", 2.4, 3.7, { size: 144, y: 40 }], ["Up to *4 players*", 3.7, 99, { size: 140, y: 40 }]],
    async stage(api) {
      const others = [];
      for (const i of [1, 2, 3]) { const s = room(i, 4), o = await api.phone({ server: s, save: { piece: i } }, 390, H); o.$("#bFriends").click(); await o.win.__tick(.02); o.$("#onlineSheet [name=code]").value = CODE; o.$('#onlineSheet [data-on="join"]').click(); for (let k = 0; k < 8; k++) await o.win.__tick(.02); others.push(o); }
      const me = room(0), p = await api.phone({ server: me }, 390, H);
      api.tap(.5, p, "#bFriends"); api.tap(1.45, p, '#onlineSheet [data-on="create"]'); api.tap(2.55, p, ".on-wa", { only: true }); api.tap(5.05, p, '#onlineSheet [data-on="start"]', { only: true, quiet: true });
      const chat = api.el("chat", `Play Business Tycoon with me! Room ${CODE}: <i>oolo.live/game/business-tycoon/play?room=${CODE}</i>`);
      return { me, p, others, chat, faces: [1, 2, 3].map((i) => api.el("who p" + i, api.A.face(i))), all: [p, ...others] };
    },
    acts: [...[3.7, 4.1, 4.5].map((t, i) => [t, ({ me, p }) => { me.count = i + 2; p.sock.hear("room", me.view()); p.log.push(["ask"]); }]),
      [5.15, ({ all }, { E }) => { E.setRandom((() => { let k = 11; return () => (k = k * 16807 % 2147483647) / 2147483647; })()); const g = E.fresh({ humans: [true, true, true, true], limit: 15, first: 0, cities: true }); all.forEach((p, i) => p.sock.hear("match", { n: 0, me: i, fresh: true, options: {}, chairs: chairs(4), state: copy(g), turn: [0], ready: 3000, left: 48000, busy: false, over: null })); }]],
    draw({ all, others, chat, faces }, t, { track, clamp, outBack }) {
      const [x, y, s, ...part] = track([[0, 540, 455, 2.55, 95, 455], [1.4, 540, 455, 2.55, 95, 455], [1.65, 540, 455, 2.5, 68, 512], [3.62, 540, 455, 2.5, 68, 512], [3.85, 540, 455, 2.38, 32, 580], [5.1, 540, 455, 2.4, 32, 580], [5.55, 277, 470, 1.32, ...BOARD]], t); all[0].place(x, y, s, 0, part);
      others.forEach((o, i) => { const p = clamp((t - 5.3 - i * .13) / .4); const z = 1.32 * outBack(p, 1.3); o.place([803, 277, 803][i], [470, 1115, 1115][i] + (1.32 - z) * BOARD[1] / 2, z, 0, BOARD, p > 0 ? 1 : 0); });
      const c = clamp((t - 2.62) / .28), out = clamp((t - 3.5) / .25); Object.assign(chat.style, { left: 300 + 900 * out ** 2 + "px", top: 1210 - 40 * c + "px", opacity: c > 0 && out < 1 ? 1 : 0, transform: `scale(${.4 + .6 * outBack(c)}) rotate(${-2 + out * 8}deg)` });
      faces.forEach((f, i) => { const a = 3.62 + i * .4, p = clamp((t - a) / .3), q = clamp((t - 5.05) / .2); Object.assign(f.style, { left: [930, 150, 930][i] + "px", top: [960, 1330, 1660][i] + "px", opacity: p > 0 ? 1 - q : 0, transform: `scale(${outBack(p)}) rotate(${[8, -8, 6][i]}deg)` }); });
    } },

  { id: "device", len: 5, speed: [[0, 2.5]], words: [["All *together?*", .02, 1.75, { size: 150, y: 40 }], ["*1 phone,*\n*4 players*", 1.75, 99, { size: 142 }]],
    async stage(api) {
      const g = position(api.E, [true, true, true, true], ["Patna Lucknow Railways Udaipur", "Shimla Srinagar Goa", "Pune Hyderabad Kolkata", "Mumbai Kochi Shipping"], { pos: [1, 10, 21, 31], round: 3 });
      const p = await playing(api, g, { save: { people: 4, bots: 0 }, full: true }); p.win.TycoonEngine.setRandom((() => { const q = [1, 4, 1, 2, 1, 2, 1, 2]; return () => ((q.length ? q.shift() : 3) - .5) / 6; })());
      for (const t of [.45, 1.6, 2.75, 3.9]) api.tap(t, p, '#panel [data-key="roll"]', { lead: .22 });
      return { p, faces: [0, 1, 2, 3].map((i) => api.el("who p" + i, api.A.face(i))) };
    },
    draw({ p, faces }, t, { track, clamp, outBack }) {
      const who = t < 1.4 ? 0 : t < 2.55 ? 1 : t < 3.7 ? 2 : 3, spot = [[125, 640], [955, 640], [955, 1730], [125, 1730]];
      const [x, y, r] = track([[0, 510, 1170, 9], [1.2, 510, 1170, 9], [1.55, 570, 1170, -9], [2.35, 570, 1170, -9], [2.7, 570, 1215, 9], [3.5, 570, 1215, 9], [3.85, 510, 1215, -9], [5, 510, 1215, -9]], t); p.place(x, y - 550, 1.72, r);
      faces.forEach((f, i) => { const a = clamp((t + .02 - i * .07) / .3), since = [0, 1.4, 2.55, 3.7][i], big = i === who ? 1.22 + .1 * Math.sin(Math.min(1, (t - since) / .3) * Math.PI) : .86; Object.assign(f.style, { left: spot[i][0] + "px", top: spot[i][1] + "px", opacity: 1, transform: `scale(${outBack(a) * big})`, boxShadow: i === who ? "0 0 0 14px #ffc22e, 0 20px 40px rgba(0,0,0,.5)" : "", filter: i === who ? "" : "brightness(.72)" }); });
    } },

  { id: "build", len: 4, top: [[3.38, 0], [3.6, 1]], speed: [[0, 1.75], [2, 1.75], [2.1, 1.5], [4, 1.5]], words: [["Buy *cities*", .02, 1.05, { size: 160, y: 30 }], ["Earn *rent*", 1.1, 2.25, { size: 160, y: 30 }], ["Build a *HOTEL!*", 2.3, 99, { size: 142, y: 40 }]],
    async stage(api) {
      const mine = ["Udaipur Jodhpur Patna", "Delhi Shimla Kochi", "Pune Kolkata", "Chennai Goa"], a = await playing(api, position(api.E, [true, false, false, false], mine, { pos: [8, 12, 24, 17], cash: [9400, 7000, 6100, 5200], round: 5, g: { phase: "buy", offer: 8 } }));
      const b = await playing(api, position(api.E, [true, false, false, false], ["Udaipur:2 Jodhpur:2 Jaipur:2 Patna", ...mine.slice(1)], { pos: [8, 12, 24, 17], cash: [16400, 7000, 6100, 5200], round: 8 }));
      b.$("#bCities").click(); await b.win.__tick(.4); b.log.length = 0;
      api.tap(.4, a, '#panel [data-key="buy"]'); [8, 7, 6, 8, 7, 6].forEach((t, i) => api.tap(2.35 + i * .19, b, `#citySheet [data-act="build"][data-at="${t}"]`, { lead: i ? .1 : .25 })); return { a, b };
    },
    acts: [[3.45, ({ b }) => b.$("#citySheet").close()]],
    draw({ a, b }, t, { track }) { if (t < 2.02) { const [s, r] = track([[0, 2.6, 0], [2, 2.66, 1]], t); a.place(540, 455, s, r, BOARD); b.hide(); return; }
      const part = track([[3.42, 55, 540], [3.5, ...BOARD]], t), [x, y, s, r] = track([[2, 540, 455, 2.55, 0], [3.42, 540, 455, 2.55, 0], [3.72, 850, -190, 3.8, -3], [4, 850, -190, 3.9, -3]], t); b.place(x, y, s, r, part); a.hide(); } },

  { id: "deal", len: 4, speed: [[0, 1.4]], words: [["Bad deal?", .02, .95, { size: 160, y: 30 }], ["*Change it!*", 1, 2.6, { size: 168, y: 30 }], ["*DEAL!*", 2.75, 99, { size: 210, y: 0 }]],
    async stage(api) {
      const me = room(0, 2); me.state = "playing"; const p = await api.phone({ server: me }, 390, H), E = api.E;
      p.$("#bFriends").click(); await p.win.__tick(.02); p.$('#onlineSheet [data-on="create"]').click(); for (let k = 0; k < 6; k++) await p.win.__tick(.02);
      const g = position(E, [true, true], ["Jaipur Udaipur Kochi Patna", "Goa Shimla Srinagar Mumbai"], { pos: [8, 17], cash: [6200, 8800], round: 4, g: { turn: 1 } });
      E.act(g, { do: "offer", deal: { a: 1, b: 0, give: [at(E, "Shimla")], get: [at(E, "Kochi")], cash: 0 } });
      const s = { p, g, n: 0, send(move) { const ev = E.act(g, move); s.n++; p.sock.hear("step", { n: s.n, step: { ev: copy(ev), g: copy(g) }, turn: [E.actor(g)], ready: 0, left: 40000, busy: false, over: null }); } };
      me.call = async (k, d) => { if (k === "act") s.send(d.move); return { ok: true }; };
      p.sock.hear("match", { n: 0, me: 0, fresh: false, options: {}, chairs: chairs(2), state: copy(g), turn: [0], ready: 0, left: 40000, busy: false, over: null }); for (let k = 0; k < 25; k++) await p.win.__tick(.02); p.log.length = 0;
      api.tap(.8, p, '#panel [data-key="counter"]'); api.tap(2.05, p, "#bOffer"); return s;
    },
    acts: [...Array.from({ length: 7 }, (_, i) => [1.2 + i * .075, ({ p }) => { const c = p.$("#cash"); c.value = -(i + 1) * 100; c.dispatchEvent(new p.win.Event("input", { bubbles: true })); p.log.push(["click"]); }]),
      [2.35, ({ p }) => p.sock.hear("said", { id: "p1", chair: 1, what: 11 })], [2.72, (s) => s.send({ do: "yes" })], [3.3, ({ p }) => p.sock.hear("said", { id: "p0", chair: 0, what: 0 })]],
    draw({ p }, t, { track }) { const [s, r, ...part] = track([[0, 2.6, 0, ...BOARD], [.82, 2.62, 0, ...BOARD], [1.02, 2.4, 0, 20, 582], [2.03, 2.42, 0, 20, 582], [2.12, 2.6, 0, ...BOARD], [2.8, 2.6, -2, ...BOARD], [4, 2.66, -1, ...BOARD]], t); p.place(540, 455, s, r, part); } },

  { id: "bots", len: 3.5, speed: [[0, 1.2], [1.35, 1.2], [1.4, 2.5], [2.2, 2.5], [2.4, 1.2]], words: [["No friends *online?*", .02, 1.35, { size: 112, y: 55 }], ["Play with *bots!*", 1.35, 99, { size: 146, y: 40 }]],
    async stage(api) {
      const a = await api.phone({ save: { level: "easy", bots: 1, length: "normal" } }, 390, H); a.$("#bLocal").click(); await a.win.__tick(.4); a.log.length = 0;
      const g = position(api.E, [true, false, false, false], ["Udaipur:4 Jodhpur:4 Jaipur:4 Delhi:2 Mumbai:3 Goa", "Shimla Kochi", "Pune Kolkata Vizag", "Chennai Lucknow"], { cash: [18400, 3100, 4200, 2600], round: 15, g: { limit: 15, first: 1, turn: 0, phase: "end" } }); g.players[0].hotels = 3; g.players[0].rent = 31200; [4100, 6900, 5200].forEach((r, i) => { g.players[i + 1].rent = r; });
      const b = await playing(api, g); b.log.length = 0;
      api.tap(.35, a, '[data-opt="bots"] [data-v="3"]', { lead: .25 }); api.tap(.72, a, '[data-opt="level"] [data-v="hard"]', { lead: .2 }); api.tap(1.15, a, "#bPlay", { lead: .25, only: true }); return { a, b };
    },
    acts: [[1.3, ({ b }) => { const end = b.$('#panel [data-key="end"]'); end?.click(); }]],
    draw({ a, b }, t, { track }) { if (t < 1.32) { a.place(540, 455, 2.4 + t * .04, 0, [28, 570]); b.hide(); return; }
      const [s, r, ...part] = track([[1.32, 2.6, 0, ...BOARD], [1.75, 2.6, 0, ...BOARD], [2, 2.36, 0, 15, 600], [3.5, 2.42, 1, 15, 600]], t); b.place(540, 455, s, r, part); a.hide(); } },

];
/** The oolo.live card (outro.html), from this second of its own clock. */
export const CARD = { id: "card", len: 3.5, from: 2.44 };
export const LENGTH = SCENES.reduce((a, s) => a + s.len, 0) + CARD.len;
