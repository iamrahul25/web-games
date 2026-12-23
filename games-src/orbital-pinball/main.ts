import "./game.css";
import { Game, DT, badges, rank, ranks } from "./game";
import { sky } from "./art";
import { table } from "./table";
import { Sound } from "./sound";
declare const GS: {
  level: (n: number) => void;
  score: (n: number) => void;
  sync: (key: string) => {
    put: (save: { has: string[]; max?: Record<string, number> }) => void;
    get: () => { has?: string[] } | null;
    on: (f: () => void) => void;
  };
};
const $ = (id: string) => document.getElementById(id)!;
const board = $("board") as HTMLCanvasElement,
  modal = $("modal") as HTMLDialogElement,
  launch = $("launch") as HTMLButtonElement;
const mobile = matchMedia("(pointer:coarse)");
const key = "orbital-pinball-v1";
type Run = { at: number; score: number };
function read() {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}") || {};
  } catch {
    return {};
  }
}
const stored = read(),
  sound = new Sound();
let best = Number(stored.best) || 0,
  vibrate = stored.vibrate === true;
let runs: Run[] = Array.isArray(stored.runs)
  ? stored.runs.filter((r: Run) => r && Number.isFinite(r.score) && Number.isFinite(r.at))
  : [];
sound.music = stored.music !== false;
sound.effects = stored.effects !== false;
const sync = GS.sync("orbital-pinball");
const unlocked = new Set<number>(Array.isArray(stored.badges) ? stored.badges : []);
function merge() {
  try {
    for (const id of sync.get()?.has || []) unlocked.add(Number(id));
  } catch {
    /* no storage */
  }
}
merge();
sync.on(merge);
function save() {
  try {
    best = Math.max(best, Number(read().best) || 0);
    localStorage.setItem(
      key,
      JSON.stringify({ best, music: sound.music, effects: sound.effects, vibrate, badges: [...unlocked], runs }),
    );
    const top = runs[0];
    // All scores are multiples of 50. Pack the UTC period before the
    // score so the site's max merge keeps each new day and week in sync.
    const day = top ? Math.floor(top.at / 86400000) : 0,
      week = day - ((day + 3) % 7);
    const value = (start: number) => start * 20000001 + Math.min(20000000, Math.floor(top.score / 50));
    sync.put({ has: [...unlocked].map(String), max: top ? { day: value(day), week: value(week) } : undefined });
  } catch {
    /* Storage is optional in private tabs. */
  }
}
let game = new Game(effect),
  view: ReturnType<typeof table>,
  time = 0,
  acc = 0,
  previous = 0;
const historyPanels: string[] = [];
let panel = "",
  started = false,
  quality = 2,
  frames = 0,
  elapsed = 0,
  lastHud = "",
  period = "day",
  scope = "local";
function toast(s: string) {
  const el = $("banner");
  el.textContent = s;
  el.classList.remove("show");
  void el.offsetWidth;
  el.classList.add("show");
}
function effect(kind: string, x = 0, z = 0, id = 0, label = "") {
  if (kind === "badge") {
    if (!unlocked.has(id)) {
      unlocked.add(id);
      save();
      if (id > 0) toast("Unlocked · " + badges[id][0]);
    }
    return;
  }
  sound.play(kind, id);
  if (vibrate && ["bumper", "sling", "special", "launch"].includes(kind)) navigator.vibrate?.(kind === "special" ? 60 : 13);
  if (label && kind !== "special") {
    const [u, v] = view.effect(kind, x, z, id);
    const el = document.createElement("span");
    el.textContent = label;
    el.style.left = u * 100 + "%";
    el.style.top = v * 100 + "%";
    $("fx").append(el);
    el.onanimationend = () => el.remove();
  }
  switch (kind) {
    case "special":
      toast(label);
      break;
    case "lost":
      toast(game.stock === 1 ? "Last ball" : "Ball ready");
      save();
      break;
    case "over":
      runs = [{ at: Date.now(), score: game.score }, ...runs].slice(0, 300);
      best = Math.max(best, game.score);
      save();
      GS.score(game.score);
      open("over");
      break;
  }
}
const digits = (n: number) => String(n).padStart(8, "0");
const num = (n: number) => n.toLocaleString("en-US");
function hud() {
  const g = game;
  const state = [
    g.score,
    g.stock,
    g.multi,
    g.mission,
    g.progress,
    g.state,
    g.combo,
    g.charging,
    Math.round(g.charge * 100),
    best,
    g.balls.length,
    mobile.matches,
  ].join("/");
  if (state === lastHud) return;
  lastHud = state;
  $("score").textContent = digits(g.score);
  $("best").textContent = digits(Math.max(best, g.score));
  $("balls").innerHTML = "<i></i>".repeat(g.stock);
  $("balls").setAttribute("aria-label", g.stock + " balls remaining");
  $("multi").textContent = g.multi + "×";
  $("rank").textContent = ranks[rank(Math.max(best, g.score))];
  $("mission").textContent = g.goal[0];
  $("goal").textContent = g.goal[1];
  $("count").textContent = g.progress + " / " + g.required;
  $("progress").innerHTML = '<i class="lit"></i>'.repeat(g.progress) + "<i></i>".repeat(g.required - g.progress);
  launch.style.setProperty("--charge", g.charge * 100 + "%");
  launch.disabled = g.state !== "ready";
  $("score").style.letterSpacing = g.score >= 100000000 ? "-.06em" : "";
  launch.querySelector("span")!.textContent = g.charging
    ? "Release · " + Math.round(g.charge * 100) + "%"
    : launch.disabled
      ? g.balls.length > 1
        ? "Multiball"
        : g.combo > 1
          ? "Combo ×" + g.combo
          : "In play"
      : "Launch ball";
  $("hint").textContent = launch.disabled
    ? mobile.matches
      ? "Tap left or right to flip"
      : "P to pause"
    : mobile.matches
      ? "Hold to charge"
      : "Hold space or button to charge";
}
const held = new Map<string, number>();
function press(code: string, i: number) {
  if (!view || modal.open || held.has(code)) return;
  sound.init();
  if (i === 2) {
    if (game.state !== "ready" || game.charging) return;
    game.charging = true;
  } else if (!game.pressed[i]) {
    game.pressed[i] = true;
    sound.play("up");
  }
  held.set(code, i);
}
function release(code: string, cancel = false) {
  const i = held.get(code);
  held.delete(code);
  if (i == null || [...held.values()].includes(i)) return;
  if (i === 2) {
    if (cancel) {
      game.charging = false;
      game.charge = 0;
    } else if (game.charging) {
      if (!started) {
        started = true;
        GS.level(1);
      }
      game.launch();
      sound.playing = true;
    }
  } else {
    game.pressed[i] = false;
    if (!cancel) sound.play("down");
  }
}
function resetInput() {
  for (const key of held.keys()) release(key, true);
}
window.addEventListener("pointerdown", (e) => {
  if (modal.open || e.button !== 0) return;
  const btn = (e.target as Element).closest("button");
  if (btn && btn !== launch) return;
  e.preventDefault();
  const i = btn === launch && !launch.disabled ? 2 : e.clientX < innerWidth / 2 ? 0 : 1;
  (e.target as Element).setPointerCapture(e.pointerId);
  press(String(e.pointerId), i);
});
window.addEventListener("pointerup", (e) => release(String(e.pointerId)));
window.addEventListener("pointercancel", (e) => release(String(e.pointerId), true));
window.addEventListener("contextmenu", (e) => e.preventDefault());
const keys: Record<string, number> = { ArrowLeft: 0, KeyA: 0, ArrowRight: 1, KeyD: 1, Space: 2 };
window.addEventListener("keydown", (e) => {
  if (e.repeat) {
    if (e.code in keys) e.preventDefault();
    return;
  }
  if (e.code === "KeyF") {
    fullscreen();
    return;
  }
  if (modal.open) {
    if (e.code === "KeyP" && panel === "pause") closePanel();
    return;
  }
  if (e.code === "Escape" || e.code === "KeyP") {
    open("pause");
    return;
  }
  if (e.code === "Enter" && document.activeElement === launch) {
    e.preventDefault();
    press(e.code, 2);
  }
  if (e.code in keys) {
    e.preventDefault();
    press(e.code, keys[e.code]);
  }
});
window.addEventListener("keyup", (e) => release(e.code));
function pause() {
  resetInput();
  if (!modal.open && game.state === "active") open("pause");
}
window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("pagehide", save);
function fullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else if (document.documentElement.requestFullscreen)
    void document.documentElement.requestFullscreen().catch(() => toast("Fullscreen unavailable"));
  else toast("Use browser fullscreen");
}
$("fullscreen").onclick = fullscreen;
function closePanel() {
  const next = historyPanels.pop();
  if (next) {
    open(next);
    return;
  }
  if (panel === "over") {
    restart();
    return;
  }
  panel = "";
  modal.close();
  sound.playing = game.state === "active";
  board.focus({ preventScroll: true });
}
function restart() {
  if (game.state !== "over" && game.score > best) {
    best = game.score;
    save();
  }
  resetInput();
  started = false;
  historyPanels.length = 0;
  panel = "";
  modal.close();
  game = new Game(effect);
  $("banner").classList.remove("show");
  $("fx").replaceChildren();
  sound.playing = false;
  hud();
}
modal.oncancel = (e) => {
  e.preventDefault();
  closePanel();
};
$("close").onclick = closePanel;
document.querySelectorAll<HTMLElement>("[data-panel]").forEach((el) => (el.onclick = () => open(el.dataset.panel!)));
const option = (action: string, text: string, value = "") =>
  '<button class="option" data-do="' + action + '">' + text + "<b>" + value + "</b></button>";
const primary = (action: string, text: string) => '<button class="primary" data-do="' + action + '">' + text + "</button>";
const row = (title: string, value: string) => '<div class="record"><span>' + title + "</span><b>" + value + "</b></div>";
const on = (b: boolean) => (b ? "On" : "Off");
function open(name: string) {
  if (!view) return;
  resetInput();
  panel = name;
  sound.playing = false;
  const c = $("content");
  modal.querySelector("h2")!.textContent = (
    { pause: "Paused", settings: "Settings", rank: "Pilot record", scores: "Leaderboard", over: "Game over" } as Record<
      string,
      string
    >
  )[name];
  $("close").hidden = name === "over";
  if (!modal.open) modal.showModal();
  switch (name) {
    case "pause":
      c.innerHTML =
        primary("resume", game.state === "active" ? "Resume" : "Play") +
        option("restart", "Restart game", "↻") +
        option("rank", "Pilot record", "›") +
        option("settings", "Settings", "›") +
        option("scores", "Leaderboard", "›");
      break;
    case "settings":
      c.innerHTML =
        option("music", "Music", on(sound.music)) +
        option("effects", "Sound effects", on(sound.effects)) +
        (typeof navigator.vibrate === "function" ? option("vibrate", "Vibration", on(vibrate)) : "") +
        option("rank", "Rank and achievements", "›") +
        "<p>Hold Space or Launch ball, then release. Flip with A and D, the arrow keys, or a tap on each side. Press P to pause.</p><p>Light A, B and C for a multiplier. Finish the first mission for multiball. Earn extra balls at 30,000 and 125,000 points.</p>";
      break;
    case "rank":
      c.innerHTML =
        row(ranks[rank(Math.max(best, game.score))], num(Math.max(best, game.score))) +
        "<p>Rank thresholds are 10k, 40k, 100k and 250k. Try alternating the two orbits, starting on the left.</p>" +
        badges.map(([n, d], i) => row(n + "<small>" + d + "</small>", unlocked.has(i) ? "✓" : "—")).join("");
      break;
    case "over":
      c.innerHTML =
        "<strong>" +
        num(game.score) +
        "</strong><p>" +
        ranks[rank(game.score)] +
        " · " +
        game.hits +
        " hits · Best combo ×" +
        game.maxCombo +
        "</p>" +
        row("Table points", num(game.score - game.bonus - game.comboPts)) +
        row("Combo points", num(game.comboPts)) +
        row("Bonuses", num(game.bonus)) +
        row("Missions cleared", String(game.mission)) +
        primary("restart", "Play again") +
        option("scores", "Leaderboard", "›");
      break;
    case "scores":
      void scores();
  }
  modal.scrollTop = 0;
}
$("content").onclick = (e) => {
  const action = (e.target as Element).closest("button")?.dataset.do;
  if (!action) return;
  if (action === "resume") {
    closePanel();
    return;
  }
  if (action === "restart") {
    restart();
    return;
  }
  if (["rank", "settings", "scores"].includes(action)) {
    historyPanels.push(panel);
    open(action);
    return;
  }
  if (panel === "scores") {
    if (["day", "week", "all"].includes(action)) period = action;
    else scope = action;
    void scores();
    return;
  }
  if (action === "effects") sound.effects = !sound.effects;
  if (action === "music") sound.music = !sound.music;
  if (action === "vibrate") vibrate = !vibrate;
  sound.init();
  save();
  open("settings");
};
function tabs(items: string[][], current: string) {
  return (
    '<div class="tabs">' +
    items
      .map(([a, t]) => '<button class="' + (a === current ? "sel" : "") + '" data-do="' + a + '">' + t + "</button>")
      .join("") +
    "</div>"
  );
}
async function scores() {
  $("content").innerHTML =
    tabs(
      [
        ["local", "This device"],
        ["global", "Online"],
      ],
      scope,
    ) +
    tabs(
      [
        ["day", "Daily"],
        ["week", "Weekly"],
        ["all", "All time"],
      ],
      period,
    ) +
    '<div id="list"></div>';
  const list = $("list");
  if (scope === "local") {
    const now = new Date();
    now.setUTCHours(0, 0, 0, 0);
    if (period === "week") now.setUTCDate(now.getUTCDate() - ((now.getUTCDay() + 6) % 7));
    const top = runs
      .filter((r) => period === "all" || r.at >= now.getTime())
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    list.innerHTML =
      top.map((r, i) => row(i + 1 + ".  " + new Date(r.at).toLocaleString(), num(r.score))).join("") ||
      "<p>Finish a game to post your score.</p>";
  } else {
    list.textContent = "Loading…";
    try {
      const origin = ["localhost", "127.0.0.1"].includes(location.hostname)
        ? location.protocol + "//" + location.hostname + ":4000"
        : "";
      const res = await fetch(origin + "/api/leaderboard?board=game&game=orbital-pinball&period=" + period + "&limit=10", {
        credentials: "include",
        signal: AbortSignal.timeout(5500),
      });
      if (!res.ok) throw Error();
      const data = await res.json();
      list.innerHTML =
        "<p>Best scores by signed-in players. Daily scores reset at midnight UTC. Weeks start on Monday.</p>";
      for (const r of data.rows) {
        const el = document.createElement("div");
        el.className = "record";
        const user = document.createElement("span"),
          points = document.createElement("b");
        user.textContent = r.rank + ". " + r.name;
        points.textContent = num(r.value);
        el.append(user, points);
        list.append(el);
      }
      if (!data.rows.length) list.append("No online scores yet.");
    } catch {
      list.textContent = "Online leaderboard unavailable. Your scores are saved on this device.";
    }
  }
}
function loop(now: number) {
  requestAnimationFrame(loop);
  const delta = Math.max(0, (now - previous) * 0.001);
  previous = now;
  if (modal.open) return;
  const dt = Math.min(delta, 0.085);
  acc += dt;
  time += dt;
  while (acc >= DT) {
    game.step();
    acc -= DT;
  }
  hud();
  view.draw(game, dt, time);
  frames++;
  elapsed += delta;
  if (elapsed > 3) {
    if (frames / elapsed < 44 && view.ratio > 0.83) {
      quality = Math.max(0.8, view.ratio * 0.8);
      view.resize(quality);
    }
    elapsed = 0;
    frames = 0;
  }
}
async function start() {
  await Promise.all([document.fonts.load("900 18px Orbitron"), document.fonts.load("700 18px Orbitron")]);
  sky($("sky") as HTMLCanvasElement);
  view = table(board);
  view.resize();
  board.tabIndex = -1;
  if (document.activeElement === document.body) board.focus({ preventScroll: true });
  new ResizeObserver(() => {
    view.resize(quality);
    view.draw(game, 0, time);
  }).observe(board);
  if (location.hash === "#test")
    Object.assign(window, {
      orbital: {
        get game() {
          return game;
        },
        restart,
      },
    });
  $("loading").remove();
  previous = performance.now();
  requestAnimationFrame(loop);
}
start().catch((err) => {
  console.error(err);
  $("loading").textContent = "Enable WebGL 2 and reload to play.";
});
