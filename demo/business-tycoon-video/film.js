// Paints any scene of cut.js, picture by picture. The game is the real one; only its clock, its dice and (in the rooms) the
// server's messages come from here.
import { SCENES } from "./cut.js";
const E = window.TycoonEngine, A = window.TycoonArt, $ = (id) => document.getElementById(id), film = $("film");
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (p) => p * p * (3 - 2 * p), outBack = (p, s = 1.9) => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2;
/** Keys [t, a, b, ...]: the values at this moment, softly from one key to the next. */
export const track = (keys, t) => { let a = keys[0]; for (const b of keys) { if (b[0] > t) { const p = smooth(clamp((t - a[0]) / (b[0] - a[0]))); return a.slice(1).map((v, i) => v + (b[i + 1] - v) * p); } a = b; } return a.slice(1); };
const speedAt = (keys, t) => track(keys ?? [[0, 1]], t)[0];

class Phone {
  constructor(id, w = 390, h = 720) { this.id = id; this.w = w; this.h = h; this.el = document.createElement("div"); this.el.className = "phone"; this.el.innerHTML = `<iframe width="${w}" height="${h}"></iframe>`; film.append(this.el); this.frame = this.el.firstChild; }
  /** full: with the row of buttons and the list of moves; else only the board. save: what the game finds in its storage. server(phone): answers like the room server. */
  async load({ save, server, setup, full } = {}) {
    localStorage.clear(); sessionStorage.clear(); history.replaceState(null, "", "/film.html"); // a room code in the address would invite this phone
    localStorage.setItem("business-tycoon-v1", JSON.stringify({ stars: {}, level: "hard", people: 1, bots: 3, length: "quick", piece: 0, sound: true, ...save }));
    if (server) localStorage.setItem("oolo.online.v1", JSON.stringify({ name: server.name }));
    await new Promise((r) => { this.frame.onload = r; this.frame.src = "/business-tycoon/index.html?" + Math.random(); });
    const w = this.win = this.frame.contentWindow; this.doc = w.document; this.log = [];
    for (const k of Object.keys(w.TycoonSound)) if (k === "play") w.TycoonSound.play = (...a) => this.log.push(a);
    if (server) { this.server = server; w.fetch = async () => ({ ok: true, json: async () => ({ ticket: "t", name: "" }) }); w.io = () => fakeSocket(this, server); }
    this.doc.head.insertAdjacentHTML("beforeend", `<style>:focus,:focus-visible{outline:none!important} ::-webkit-scrollbar{display:none} *{caret-color:transparent!important}${full ? "" : " #ledger,#bar{visibility:hidden!important}"}</style>`);
    await this.doc.fonts.ready; await Promise.all(["600 20px 'Baloo 2'", "800 20px 'Baloo 2'", "600 16px Geist"].map((f) => this.doc.fonts.load(f))); setup?.(this);
  }
  $(q) { return this.doc.querySelector(q); }
  /** Shows the part [top, height] of the game, its upper edge at y on the film. */
  place(x, y, s, r = 0, [top, high] = [0, this.h], o = 1) { y += high * s / 2; this.frame.style.marginTop = -top + "px";
    Object.assign(this.el.style, { width: this.w + "px", height: high + "px", opacity: o, transform: `translate(${x}px,${y}px) rotate(${r}deg) scale(${s}) translate(${-this.w / 2}px,${-high / 2}px)` }); this.at = { x, y, s, r, mid: top + high / 2 }; }
  hide() { this.el.style.opacity = 0; }
  /** Where something in the phone is on the film. */
  point(q) { const el = typeof q === "string" ? this.$(q) : q; if (!el) return null; const b = el.getBoundingClientRect(); if (!b.width) return null; const a = this.at.r * Math.PI / 180, dx = (b.left + b.width / 2 - this.w / 2) * this.at.s, dy = (b.top + b.height / 2 - this.at.mid) * this.at.s; return [this.at.x + dx * Math.cos(a) - dy * Math.sin(a), this.at.y + dx * Math.sin(a) + dy * Math.cos(a)]; }
}
/** Speaks like Socket.IO's client; `server` decides what comes back. */
function fakeSocket(phone, server) {
  const on = {}, s = { connected: false, active: true, on: (k, f) => (on[k] ??= []).push(f), off: (k, f) => { on[k] = (on[k] ?? []).filter((x) => x !== f); }, disconnect() {}, connect() { s.connected = true; Promise.resolve().then(() => s.hear("connect")); },
    hear: (k, v) => { for (const f of [...on[k] ?? []]) f(v); }, timeout: () => ({ emitWithAck: async (k, d) => server.call?.(k, d, phone) ?? { ok: true } }), emit() {} };
  phone.sock = s; return s;
}

const lines = [];
function words(list, t) {
  while (lines.length < list.length) { const d = document.createElement("div"); d.className = "line"; $("words").append(d); lines.push(d); }
  lines.forEach((d, i) => { const w = list[i]; if (!w || t < w[1] || t >= w[2]) { d.style.opacity = 0; return; }
    const [text, a, b, o = {}] = w, p = clamp((t - a) / .24), q = clamp((b - t) / .12); if (d.dataset.t !== text) { d.dataset.t = text; d.innerHTML = text.replace(/\*(.+?)\*/g, "<b>$1</b>"); }
    d.style.fontSize = (o.size ?? 118) + "px"; d.style.top = (o.y ?? 0) + "px"; d.style.opacity = Math.min(1, p * 4) * (b >= 90 ? 1 : q); d.style.transform = `scale(${.6 + .4 * outBack(p)}) rotate(${(o.tilt ?? 0) * p}deg)`; });
}
let taps = [], shake = 0;
const api = { E, A, $, film, Phone, clamp, smooth, outBack, track,
  /** The finger goes to q, presses at time t and the button is clicked. */
  tap(t, phone, q, more = {}) { taps.push({ t, phone, q, ...more }); }, shakeAt(t, k = 1) { api.quake = [t, k]; }, el(cls, html = "") { const d = document.createElement("div"); d.className = cls; d.innerHTML = html; film.append(d); return d; } };
function finger(t) {
  let show = 0; for (const k of taps) { const lead = k.lead ?? .3; if (t < k.t - lead || t > k.t + .22 || k.phone.el.style.opacity === "0") continue; const p = k.phone.point(k.q) ?? k.last; if (!p) continue; k.last = p;
    const inn = smooth(clamp((t - k.t + lead) / lead)), press = t >= k.t - .04 ? .78 : 1; show = Math.min(1, inn * 3) * clamp((k.t + .22 - t) / .12);
    Object.assign($("tap").style, { left: p[0] + (1 - inn) * 170 + "px", top: p[1] + (1 - inn) * 230 + "px", transform: `scale(${press})` }); }
  $("tap").style.opacity = show; const last = taps.filter((k) => k.t <= t && t < k.t + .45 && !k.quiet && k.phone.el.style.opacity !== "0").at(-1);
  if (last?.last) { const p = (t - last.t) / .45; Object.assign($("ring").style, { left: last.last[0] + "px", top: last.last[1] + "px", opacity: 1 - p, transform: `scale(${.5 + p * 1.1})` }); } else $("ring").style.opacity = 0;
}
let scene = null, state = null, played = 0, phones = [];
async function step(dtFilm) { // one picture of 1/60 s
  const t = played / 60, dt = dtFilm * speedAt(scene.speed, Math.max(0, t));
  for (const k of taps) if (!k.done && t >= k.t) { k.done = true; const el = typeof k.q === "string" ? k.phone.$(k.q) : k.q; if (!el) console.error(`${scene.id}: nothing to tap at ${k.t}: ${k.q}`); else { k.last = k.phone.point(el); if (!k.only) el.click(); } }
  for (const a of scene.acts ?? []) if (!a.done && t >= a[0]) { a.done = true; await a[1](state, api); }
  for (const p of phones) { await p.win.__tick(dt); for (const l of p.log) l.when ??= t; }
  played++;
}
function paint(t) {
  $("top").style.opacity = track(scene.top ?? [[0, 0]], t)[0]; $("rays").style.transform = `rotate(${(scene.start + t) * 5}deg)`; $("flash").style.opacity = 0; $("white").style.opacity = scene.cut === false ? 0 : .5 * clamp(1 - t / .1);
  scene.draw(state, t, api); const q = api.quake; film.style.transform = q && t >= q[0] && t < q[0] + .5 ? `translate(${Math.sin(t * 95) * 20 * q[1] * (1 - (t - q[0]) / .5)}px,${Math.cos(t * 83) * 15 * q[1] * (1 - (t - q[0]) / .5)}px)` : "";
  words(scene.words ?? [], t); finger(t);
}
window.__film = {
  async open(id) { let start = 0; for (const s of SCENES) { if (s.id === id) scene = { ...s, start, acts: (s.acts ?? []).map((a) => [...a]) }; start += s.len; } taps = []; api.quake = null; for (const p of phones) p.el.remove(); document.querySelectorAll(".who,.chat,.extra").forEach((x) => x.remove()); phones = [];
    api.phone = async (o, w, h) => { const p = new Phone(phones.length, w, h); phones.push(p); await p.load(o); return p; };
    const pre = Math.round((scene.pre ?? 0) * 60); played = -pre; state = await scene.stage(api); for (const p of phones) p.log.length = 0; paint(0); for (let i = 0; i < pre; i++) await step(1 / 60); paint(0); return Math.round(scene.len * 60); },
  /** Goes on to picture n and shows it. */
  async to(n) { while (played < n) await step(1 / 60); paint(n / 60); },
  sounds: () => { const all = phones.flatMap((p) => p.log.filter((l) => l.when !== undefined).map((l) => JSON.stringify([+l.when.toFixed(3), ...l]))); return [...new Set(all)].map((x) => JSON.parse(x)); }, // four phones that say the same are one
};
await document.fonts.ready; await Promise.all(["800 100px 'Baloo 2'", "600 40px Geist"].map((f) => document.fonts.load(f))); window.ready = true;
