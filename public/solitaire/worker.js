/* The solver works here, off the page. A job { id, fn, args } calls one function of the engine and answers { id, r }. */
/* global importScripts, SolitaireEngine */
importScripts('engine.js');
onmessage = (e) => { const { id, fn, args } = e.data; postMessage({ id, r: SolitaireEngine[fn](...args) }); };
