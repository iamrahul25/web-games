/**
 * Opens a page of the site in headless Chrome, plays through the steps you give it, saves pictures and prints every error:
 * for trying a game without a person. The browser pane throttles games, so its speed says nothing; this doesn't.
 *
 *   npm run look -- <pictures> <page> <size> [step ...]
 *   npm run look -- C:/tmp/dune game/dunefall/play 1280x760 @2000 !start "#key Space" @3000 !playing
 *
 * pictures: where they go, without the ending (C:/tmp/dune-start.jpg). page: from the site's root, without the first
 * slash, which Git Bash would turn into a Windows path. size: 1280x760, or 390x780m for a phone with touch.
 * Steps: @500 waits, in milliseconds · !name takes a picture · #key Code [key] [keyCode] [held ms] · #tap x y · #click x y ·
 * #hold x y ms · #drag x1 y1 x2 y2 [ms] · anything else is JavaScript to run in the page, and its value is printed.
 * Needs the site running (npm run dev; BASE for another address) and Google Chrome (CHROME for its path).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [out, page, size, ...steps] = process.argv.slice(2);
if (!size) throw new Error("npm run look -- <pictures> <page> <size> [step ...]");
const CHROME = process.env.CHROME ?? ["C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find(existsSync);
const phone = size.endsWith("m"), [width, height] = size.replace("m", "").split("x").map(Number);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), "look-")), port = 9800 + Math.floor(Math.random() * 900);
const proc = spawn(CHROME, ["--headless=new", "--mute-audio", "--hide-scrollbars", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
try {
  let ws;
  for (let i = 0; i < 80 && !ws; i++) {
    try { const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); if (tab) ws = new WebSocket(tab.webSocketDebuggerUrl); } catch { /* not up yet */ }
    if (!ws) await sleep(200);
  }
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0;
  const waiting = new Map(), errors = new Set();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.method === "Runtime.exceptionThrown") errors.add(`exception: ${m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text}`);
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) errors.add(`${m.params.type}: ${m.params.args.map((a) => a.value ?? a.description).join(" ")}`);
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") errors.add(`${m.params.entry.text} ${m.params.entry.url ?? ""}`);
    waiting.get(m.id)?.(m);
    waiting.delete(m.id);
  });
  const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  const press = async (x1, y1, x2, y2, ms) => {
    const at = (type, x, y) => phone
      ? send("Input.dispatchTouchEvent", { type: { down: "touchStart", move: "touchMove", up: "touchEnd" }[type], touchPoints: type === "up" ? [] : [{ x, y }] })
      : send("Input.dispatchMouseEvent", { type: { down: "mousePressed", move: "mouseMoved", up: "mouseReleased" }[type], x, y, button: "left", buttons: type === "up" ? 0 : 1, clickCount: 1 });
    await at("down", x1, y1);
    const moves = x1 === x2 && y1 === y2 ? 0 : 12;
    if (!moves) await sleep(ms);
    for (let i = 1; i <= moves; i++) { await at("move", x1 + ((x2 - x1) * i) / moves, y1 + ((y2 - y1) * i) / moves); await sleep(ms / moves); }
    await at("up", x2, y2);
  };

  for (const domain of ["Page", "Runtime", "Log"]) await send(`${domain}.enable`);
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
  if (phone) await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await send("Page.navigate", { url: page.startsWith("http") ? page : `${process.env.BASE ?? "http://localhost:3000"}/${page.replace(/^\//, "")}` });
  for (const step of steps) {
    if (step[0] === "@") await sleep(Number(step.slice(1)));
    else if (step[0] === "!") writeFileSync(`${out}-${step.slice(1)}.jpg`, Buffer.from((await send("Page.captureScreenshot", { format: "jpeg", quality: 80 })).result.data, "base64"));
    else if (step[0] === "#") {
      const [kind, ...a] = step.slice(1).split(" "), n = a.map(Number);
      if (kind === "key") for (const type of ["keyDown", "keyUp"]) { await send("Input.dispatchKeyEvent", { type, code: a[0], key: a[1] || a[0], windowsVirtualKeyCode: n[2] || 0 }); await sleep(type === "keyDown" ? n[3] || 30 : 20); }
      else if (kind === "tap" || kind === "click") await press(n[0], n[1], n[0], n[1], 40);
      else if (kind === "hold") await press(n[0], n[1], n[0], n[1], n[2]);
      else if (kind === "drag") await press(n[0], n[1], n[2], n[3], n[4] || 300);
      else throw new Error(`no step is called #${kind}`);
    } else {
      const { result: r } = await send("Runtime.evaluate", { expression: step, awaitPromise: true, returnByValue: true, userGesture: true, replMode: true });
      console.log(r.exceptionDetails ? `throws ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}` : JSON.stringify(r.result.value));
    }
  }
  console.log(errors.size ? [...errors].slice(0, 15).join("\n") : "no errors");
} finally {
  proc.kill();
  await sleep(400);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome still holds a file */ }
}
