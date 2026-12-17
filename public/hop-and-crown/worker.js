/* The bots think here, off the page. A job { id, fn, args } calls one function of the engine and answers { id, r }. */
/* global importScripts, CheckersEngine */
importScripts('engine.js');
onmessage = (e) => { const { id, fn, args } = e.data; postMessage({ id, r: CheckersEngine[fn](...args) }); };
