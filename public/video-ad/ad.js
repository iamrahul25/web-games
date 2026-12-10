/* oolo.live end-card ad: loads the real logo, runs the 4.5 s timeline, and wires replay / frame shape / full screen.
   URL options: ?ratio=16/9|9/16|1/1  ?once (play one time; by default it loops every 6.5 s)  ?clean (no controls, for screen recording). */
(function () {
  "use strict";

  var URL_TEXT = "oolo.live";
  var TYPE_START = 1300; // ms: the bar has landed
  var TYPE_STEP = 110; // ms per letter → done by ~2.3 s
  var ENTER_AT = 2450; // ms: "press Enter"
  var LOOP_EVERY = 6500; // 4.5 s animation + 2 s hold on the final frame

  var params = new URLSearchParams(location.search);
  var body = document.body;
  var stage = document.getElementById("stage");
  var logo = document.getElementById("logo");
  var typed = document.getElementById("typed");
  var controls = document.getElementById("controls");
  var timers = [];

  /* ---------- Logo: inline the site's own SVG so each part can move on its own ---------- */
  function loadLogo() {
    return fetch("/home/logo-dark.svg")
      .then(function (r) { return r.text(); })
      .then(function (svgText) {
        logo.innerHTML = svgText;
        var svg = logo.querySelector("svg");
        svg.removeAttribute("width");
        svg.removeAttribute("height");
        svg.setAttribute("aria-hidden", "true");
        var paths = svg.querySelectorAll("path");
        var circles = svg.querySelectorAll("circle");
        // Order in the file: loop "oo", "l", ring, d-pad, then blue / red / yellow buttons.
        paths[0].classList.add("p-loop");
        paths[0].setAttribute("pathLength", "1");
        paths[1].classList.add("p-l");
        paths[2].classList.add("p-pad");
        circles[0].classList.add("p-ring");
        ["b1", "b2", "b3"].forEach(function (c, i) {
          if (circles[i + 1]) circles[i + 1].classList.add("p-btn", c);
        });
        // The "l" carries its own transform attribute; wrap it so CSS can scale the group instead.
        var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("class", "p-l");
        paths[1].classList.remove("p-l");
        paths[1].parentNode.insertBefore(g, paths[1]);
        g.appendChild(paths[1]);
      })
      .catch(function () {
        logo.innerHTML = '<span style="font-size:22cqmin;font-weight:700">oolo</span>';
      });
  }

  /* ---------- Timeline ---------- */
  function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function at(ms, fn) {
    timers.push(setTimeout(fn, ms));
  }

  function renderTyped(n) {
    var s = URL_TEXT.slice(0, n);
    var dot = s.indexOf(".");
    typed.innerHTML = dot < 0 ? s : s.slice(0, dot) + '<span class="dot">.</span>' + s.slice(dot + 1);
  }

  function play() {
    clearTimers();
    stage.classList.remove("play", "entered");
    renderTyped(0);
    void stage.offsetWidth; // restart every CSS animation
    stage.classList.add("play");

    for (var i = 1; i <= URL_TEXT.length; i++) {
      (function (n) { at(TYPE_START + (n - 1) * TYPE_STEP, function () { renderTyped(n); }); })(i);
    }
    at(ENTER_AT, function () { stage.classList.add("entered"); });
    if (!params.has("once")) at(LOOP_EVERY, play);
  }

  /* ---------- Frame shape ---------- */
  var ratioButtons = document.querySelectorAll("[data-ratio]");
  function setRatio(r) {
    if (["fit", "16/9", "9/16", "1/1"].indexOf(r) < 0) r = "fit";
    if (r === "fit") delete body.dataset.ratio;
    else body.dataset.ratio = r;
    ratioButtons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.ratio === r)); });
  }
  ratioButtons.forEach(function (b) {
    b.addEventListener("click", function () { setRatio(b.dataset.ratio); play(); });
  });
  setRatio(params.get("ratio") || "fit");

  /* ---------- Full screen ---------- */
  var root = document.documentElement;
  var fsBtn = document.getElementById("fs");
  var canFs = !!(root.requestFullscreen || root.webkitRequestFullscreen);
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function toggleFs() {
    if (fsElement()) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else {
      var p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      if (p && p.catch) p.catch(function () {});
    }
  }
  function onFsChange() {
    var on = !!fsElement();
    body.classList.toggle("is-fs", on);
    fsBtn.setAttribute("aria-label", on ? "Exit full screen" : "Full screen");
    if (on) play(); // start fresh, ready to record
  }
  if (canFs) {
    fsBtn.addEventListener("click", toggleFs);
    document.addEventListener("fullscreenchange", onFsChange);
    document.addEventListener("webkitfullscreenchange", onFsChange);
  } else {
    fsBtn.hidden = true; // e.g. iPhone Safari: no page full screen
  }

  /* ---------- Replay, keys, auto-hiding controls ---------- */
  document.getElementById("replay").addEventListener("click", play);
  stage.addEventListener("click", play);
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("button") && (e.key === " " || e.key === "Enter")) return;
    if (e.key === "r" || e.key === "R" || e.key === " ") { e.preventDefault(); play(); }
    else if ((e.key === "f" || e.key === "F") && canFs) toggleFs();
  });

  var hideTimer;
  function showControls() {
    if (params.has("clean")) return;
    controls.classList.remove("hidden");
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      if (!controls.matches(":hover") && !controls.contains(document.activeElement)) controls.classList.add("hidden");
    }, 2200);
  }
  if (params.has("clean")) controls.classList.add("hidden");
  ["pointermove", "pointerdown", "keydown"].forEach(function (ev) { document.addEventListener(ev, showControls); });

  /* ---------- Go ---------- */
  var fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.all([loadLogo(), Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 800); })])]).then(function () {
    play();
    showControls();
  });
})();
