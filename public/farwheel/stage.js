/* Farwheel: the screen. Playing sideways on a phone that is held or locked upright, the size of the picture, and where fingers are. FW.Stage */
(() => {
  'use strict';
  const FW = globalThis.FW, body = document.body, set = (k, v) => document.documentElement.style.setProperty(k, v), full = () => document.fullscreenElement || document.webkitFullscreenElement; let mine = false; const told = [];
  const St = FW.Stage = {
    /** side: the player asked for sideways play. turned: the page is still upright, so the whole game is drawn a quarter turn round. */
    side: false, turned: false, w: 1, h: 1,
    get upright() { return innerHeight > innerWidth; }, get tall() { return St.h > St.w; },
    /** Where a pointer is, in the game's own left to right and top to bottom. */
    loc: (e) => St.turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY],
    /** The same, counted from the corner of an element. */
    inside(e, el) { const r = el.getBoundingClientRect(), [x, y] = St.loc(e); return St.turned ? [x - r.top, y - (innerWidth - r.right)] : [x - r.left, y - r.top]; },
    onFit: (f) => { told.push(f); },
    fit() {
      St.turned = St.side && St.upright; const w = St.w = St.turned ? innerHeight : innerWidth, h = St.h = St.turned ? innerWidth : innerHeight, c = (k, v) => body.classList.toggle(k, v);
      set('--w', `${w / 100}px`); set('--h', `${h / 100}px`); set('--wide', `${innerWidth}px`); c('turned', St.turned); c('w860', w <= 860); c('w560', w <= 560); c('h520', h <= 520); c('flat', w >= 600 && h <= 520); for (const f of told) f();
    },
    /** Fills the screen and turns it, where the browser allows that. Where it does not (an iPhone, a locked screen), fit() turns the game itself. Needs a tap. */
    async fill() {
      if (!St.side) return; const el = window.frameElement || document.documentElement, go = el.requestFullscreen || el.webkitRequestFullscreen, scr = (window.frameElement ? parent : window).screen;
      try { if (go && !full() && !window.frameElement?.ownerDocument.fullscreenElement) { await go.call(el, { navigationUI: 'hide' }); mine = true; } await scr.orientation.lock('landscape'); } catch { /* not allowed here: the game is turned instead */ } St.fit();
    },
    async sideways(on, tap = true) {
      St.side = on; St.fit(); if (!tap) return; if (on) return St.fill(); const d = window.frameElement ? parent.document : document;
      try { (window.frameElement ? parent : window).screen.orientation.unlock(); } catch { /* never locked */ } try { if (mine && d.fullscreenElement) await d.exitFullscreen(); } catch { /* already out */ } mine = false; St.fit();
    },
  };
  addEventListener('resize', St.fit); St.fit();
})();
