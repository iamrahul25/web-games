/* Runs the Water Sort solver off the main thread, for hints and dead-end checks. */
importScripts('engine.js');
self.onmessage = (e) => {
  const { id, tubes, cap, limit } = e.data;
  const r = self.WaterEngine.solve(tubes, cap, limit || 300000);
  self.postMessage({ id, path: r.path, done: r.done });
};
